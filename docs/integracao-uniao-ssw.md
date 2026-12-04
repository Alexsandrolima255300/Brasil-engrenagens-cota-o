# Integração União Transportes — SSW Cotação

## Referência técnica
- Ajuda oficial: https://ssw.inf.br/ws/sswCotacao/help.html
- WSDL publicado pela SSW: https://ssw.inf.br/ws/sswCotacao/index.php?wsdl
- Operações documentadas: `cotar()` e `getMercadoria()`.

## Situação
A União informou que o acesso utiliza o domínio SSW `CPT` e o login de WebService `bengrena`. A senha recebida deve ser cadastrada somente como segredo no ambiente de produção/homologação da Vercel, nunca neste arquivo, no GitHub ou no frontend. Não registrar credenciais em logs.

A transportadora informou também que o CNPJ pagador e as tabelas estão associados ao usuário. O CNPJ pagador exato ainda precisa ser confirmado para preencher o parâmetro obrigatório `cnpjPagador`. As tabelas aplicáveis devem ser confirmadas pela resposta do serviço e pelos dados associados ao usuário.

## Operação cotar()

Parâmetros documentados:

| Parâmetro | Obrigatório | Observação |
|---|---|---|
| dominio | Sim | Sigla de três caracteres |
| login | Sim | Usuário do WebService |
| senha | Sim | Segredo de integração |
| cnpjPagador | Sim | CNPJ do pagador do frete, somente números |
| cepOrigem | Sim | CEP numérico |
| cepDestino | Sim | CEP numérico |
| valorNF | Sim | Valor da nota fiscal / mercadoria |
| quantidade | Sim | Quantidade de volumes |
| peso | Condicional | Kg, até 3 casas; peso ou volume deve ser informado |
| volume | Condicional | m³, até 4 casas; peso ou volume deve ser informado |
| mercadoria | Sim | Código interno; documentação indica padrão 1 quando não houver exigência específica |
| cnpjDestinatario | Não | CNPJ do destinatário |
| coletar | Não | S/N |
| entDificil | Não | S/N |
| destContribuinte | Não | S/N |
| altura/largura/comprimento | Não | Dimensões em metros, quando aplicável |
| cnpjRemetente | Não | CNPJ do remetente |

O sistema deve enviar peso bruto calculado conforme a regra de embalagem aprovada pela Brasil Engrenagens. Para cotações por cubagem, enviar o volume total em m³. Não enviar dimensões individuais sem validar o formato esperado pelo serviço: a página de ajuda descreve altura como decimal e largura/comprimento como inteiro, embora diga que as dimensões são em metros.

## Retorno e normalização
O método retorna XML em uma string. Interpretar e armazenar, no mínimo:
- código de erro e mensagem;
- peso de cálculo;
- prazo em dias corridos e dias úteis;
- data prevista;
- total do frete;
- componentes: frete peso, frete valor, despacho, CAT, ITR, GRIS, pedágio, impostos, coleta, entrega, TRT, TAR, POS, TDE e demais taxas retornadas;
- tabela de cálculo (`tabCalculo`).

Tratamento de erro documentado:
- `-2`: falha de login, erro interno ou domínio não encontrado;
- `-1`: erro que impede a simulação, por exemplo pagador ou CEP inválido;
- `0`: cotação calculada sem ressalvas;
- `1`: cotação calculada com alerta na mensagem. Não descartar o preço; apresentar a ressalva ao vendedor.

## Operação getMercadoria()
Recebe domínio, login, senha e CNPJ pagador; retorna os códigos e descrições de mercadoria disponíveis para o usuário. Executar essa consulta na etapa de configuração/homologação e manter a lista retornada para seleção no formulário, se houver mais de uma opção.

## Segredos de ambiente planejados
- `UNIAO_SSW_DOMINIO`
- `UNIAO_SSW_LOGIN`
- `UNIAO_SSW_SENHA`
- `UNIAO_SSW_CNPJ_PAGADOR`

Os valores devem ser configurados como variáveis/segredos no projeto Vercel, apenas no ambiente server-side. Não incluir valores reais em arquivos versionados.

## Pendências antes da primeira cotação real
1. Confirmar o CNPJ pagador exato associado ao login.
2. Consultar `getMercadoria()` e confirmar o código adequado para carga batida e carga diversa (ou se ambos usam o padrão 1).
3. Confirmar valorNF e a origem do valor da nota no formulário do TMS.
4. Confirmar se coleta, entrega difícil e contribuinte devem ser informados ou podem usar o padrão N.
5. Homologar com CEPs e uma operação real conhecida, comparando preço, taxas, prazo e tabela com a cotação emitida pela União.
6. Configurar a senha no ambiente seguro da Vercel e rotacioná-la após o primeiro teste, pois foi compartilhada em conversa.

## Critério de ativação
A União permanece como “Integração em configuração” até autenticação, consulta de mercadorias e pelo menos uma cotação de homologação serem concluídas e conferidas com a transportadora.
