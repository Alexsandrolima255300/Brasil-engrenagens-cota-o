const WSDL_URL = "https://ssw.inf.br/ws/sswCotacao/index.php?wsdl";
const SOAP_ENV = "http://schemas.xmlsoap.org/soap/envelope/";

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
}[c]));

function tag(xml, name) {
  const re = new RegExp("<(?:[\\w.-]+:)?"+name+"\\b[^>]*>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?"+name+"\\s*>", "i");
  const m = String(xml || "").match(re);
  return m ? decodeXml(m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim()) : "";
}
function decodeXml(s) {
  return String(s).replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,"&");
}
function parseInnerXml(xml) {
  const out = {};
  const names = ["erro","mensagem","pesoCalculo","prazo","totalFrete","fretePeso","freteValor","despacho","cat","itr","gris","pedagio","tas","adiclocal","suframa","devcannf","reembolso","outros","coleta","entrega","adicFrete","trt","impostos","tabCalculo","tar","pos","tdc","entGeral","agenda","paletiz","separa","capataz","veicDedic","CO2","RDC","seguroFluvial","redespFluvial","dataPrevisao","diasUteis"];
  for (const n of names) {
    const v = tag(xml,n);
    if (v !== "") out[n] = ["mensagem","tabCalculo","dataPrevisao"].includes(n) ? v : (Number.isFinite(Number(v)) ? Number(v) : v);
  }
  return out;
}
function config() {
  const required = ["UNIAO_SSW_DOMINIO","UNIAO_SSW_LOGIN","UNIAO_SSW_SENHA","UNIAO_SSW_CNPJ_PAGADOR"];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) return { missing };
  return { values: {
    dominio: process.env.UNIAO_SSW_DOMINIO,
    login: process.env.UNIAO_SSW_LOGIN,
    senha: process.env.UNIAO_SSW_SENHA,
    cnpjPagador: process.env.UNIAO_SSW_CNPJ_PAGADOR.replace(/\\D/g,"")
  }};
}
async function soapCall(operation, params) {
  const cfg = config();
  if (cfg.missing) {
    const err = new Error("Configuração da União incompleta. Falta cadastrar o CNPJ pagador no ambiente seguro da Vercel.");
    err.status = 503;
    throw err;
  }
  const wsdlRes = await fetch(WSDL_URL, { signal: AbortSignal.timeout(12000) });
  if (!wsdlRes.ok) throw new Error("Não foi possível carregar o contrato WSDL da SSW.");
  const wsdl = await wsdlRes.text();
  const ns = (wsdl.match(/targetNamespace=["']([^"']+)["']/i) || [])[1];
  const endpoint = (wsdl.match(/<(?:\\w+:)?address\\b[^>]*location=["']([^"']+)["']/i) || [])[1];
  const actionRe = new RegExp("<(?:[\\w.-]+:)?operation\\s+name=[\"']"+operation+"[\"'][^>]*>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?operation\\s*>","i");
  const opBlock = wsdl.match(actionRe);
  const action = opBlock && ((opBlock[1].match(/soap(?:12)?:operation[^>]*soapAction=["']([^"']*)["']/i) || [])[1]);
  if (!ns || !endpoint) throw new Error("Contrato WSDL da SSW sem namespace ou endereço SOAP reconhecível.");
  const allParams = { ...cfg.values, ...params };
  const children = Object.entries(allParams).filter(([,v]) => v !== undefined && v !== null && v !== "").map(([k,v]) => "<"+k+">"+esc(v)+"</"+k+">").join("");
  const envelope = '<?xml version="1.0" encoding="UTF-8"?>' +
    '<soapenv:Envelope xmlns:soapenv="'+SOAP_ENV+'" xmlns:ssw="'+esc(ns)+'"><soapenv:Header/><soapenv:Body><ssw:'+operation+'>'+children+'</ssw:'+operation+'></soapenv:Body></soapenv:Envelope>';
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/xml; charset=utf-8", "SOAPAction": '"'+(action || "")+'"', "Accept": "text/xml" },
    body: envelope,
    signal: AbortSignal.timeout(20000)
  });
  const raw = await response.text();
  if (!response.ok) throw new Error("SSW respondeu HTTP "+response.status+".");
  const fault = tag(raw,"faultstring") || tag(raw,"Reason");
  if (fault) throw new Error("Falha SOAP da SSW: "+fault.slice(0,240));
  const returned = tag(raw,"return") || tag(raw,operation+"Result") || tag(raw,"result");
  if (!returned) throw new Error("Resposta SOAP sem conteúdo de retorno reconhecível.");
  return returned;
}
function digits(v) { return String(v ?? "").replace(/\\D/g,""); }
function validCep(v) { return /^\\d{8}$/.test(digits(v)); }

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control","no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido." });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const action = body.action || "quote";
    if (action === "mercadorias") {
      const raw = await soapCall("getMercadoria", {});
      const matches = [...raw.matchAll(/<mercadoria\\b[^>]*>([\\s\\S]*?)<\\/mercadoria>/gi)];
      const mercadorias = matches.map((m) => ({ codigo: Number(tag(m[1],"codigo")), descricao: tag(m[1],"descricao") })).filter((m) => Number.isFinite(m.codigo) && m.descricao);
      return res.status(200).json({ ok: true, mercadorias });
    }
    if (action !== "quote") return res.status(400).json({ error: "Ação inválida." });
    const cepOrigem = digits(body.cepOrigem), cepDestino = digits(body.cepDestino);
    const valorNF = Number(body.valorNF), peso = Number(body.peso), quantidade = Math.floor(Number(body.quantidade));
    if (!validCep(cepOrigem) || !validCep(cepDestino)) return res.status(400).json({ error: "Informe CEPs válidos com 8 dígitos." });
    if (!(valorNF > 0) || !Number.isFinite(valorNF)) return res.status(400).json({ error: "Informe o valor da nota fiscal/mercadoria." });
    if (!(peso > 0) || !Number.isFinite(peso)) return res.status(400).json({ error: "Peso bruto inválido." });
    if (!(quantidade > 0) || quantidade > 99999) return res.status(400).json({ error: "Quantidade de volumes inválida." });
    const destinatario = digits(body.cnpjDestinatario);
    const params = {
      cepOrigem, cepDestino, valorNF: valorNF.toFixed(2),
      quantidade, peso: peso.toFixed(3),
      mercadoria: Number.isInteger(Number(body.mercadoria)) && Number(body.mercadoria) > 0 ? Number(body.mercadoria) : 1,
      coletar: body.coletar === true ? "S" : "N",
      entDificil: body.entDificil === true ? "S" : "N",
      destContribuinte: body.destContribuinte === true ? "S" : "N"
    };
    if (/^\\d{14}$/.test(destinatario)) params.cnpjDestinatario = destinatario;
    const xml = await soapCall("cotar", params);
    const result = parseInnerXml(xml);
    if (result.erro === undefined) throw new Error("A SSW retornou XML sem código de processamento.");
    if (result.erro < 0) return res.status(422).json({ ok: false, result, error: result.mensagem || "A SSW não conseguiu calcular o frete." });
    if (result.totalFrete === undefined) throw new Error("A resposta da SSW não contém o valor total do frete.");
    return res.status(200).json({ ok: true, carrier: "União Transportes", result, warning: result.erro === 1 });
  } catch (error) {
    const status = error.status || 502;
    return res.status(status).json({ error: status === 502 ? "Não foi possível concluir a consulta à União/SSW. Tente novamente ou contate o administrador." : error.message });
  }
};
