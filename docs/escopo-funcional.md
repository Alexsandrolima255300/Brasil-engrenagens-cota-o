# Escopo funcional e regras operacionais — TMS

## 1. Jornada de cotação

1. Vendedor informa dados do cliente, origem, destino, modalidade pretendida e mercadoria.
2. Informa peso, quantidade de volumes e dimensões da mercadoria; quando aplicável, seleciona embalagem.
3. Motor de carga calcula distribuição de volumes, tara, peso bruto e cubagem.
4. Motor de elegibilidade avalia cada transportadora por região atendida, modalidade, tipo de carga, limites de peso/dimensão/cubagem e restrições específicas.
5. Sistema consulta em paralelo somente as transportadoras elegíveis.
6. Normaliza respostas para um comparativo único, preservando preço, prazo, validade, serviços, adicionais e observações.
7. Vendedor seleciona uma opção e salva a cotação com um identificador único.

## 2. Tipos de carga e modalidade

O cadastro de transportadoras precisa indicar explicitamente se atende:
- Carga batida.
- Carga diversa.

Cada modalidade terá regras próprias por transportadora. A elegibilidade não pode ser inferida apenas pelo nome comercial da modalidade. Deve ser configurável e apresentar o motivo quando uma transportadora não atender.

## 3. Motor de embalagem

### Dados fornecidos

| Tipo | Altura | Largura | Comprimento | Cubagem | Limite/faixa | Tara |
|---|---:|---:|---:|---:|---:|---:|
| Caixa pequena | 10 cm | 20 cm | 20 cm | 0,0040 m³ | até 15 kg | 0 kg |
| Caixa grande | 10 cm | 40 cm | 40 cm | 0,0160 m³ | até 30 kg | 0 kg |
| Palete pequeno | 70 cm | 70 cm | 70 cm | 0,3430 m³ | 151 a 500 kg | 15 kg |
| Caixote grande | 70 cm | 70 cm | 100 cm | 0,4900 m³ | 501 a 800 kg | 30 kg |

### Regras informadas

- Até 150 kg: carga em caixas separadas.
- Acima de 150 kg: palete pequeno ou caixote grande conforme a faixa de peso.
- Somar a tara ao peso da mercadoria para formar o peso bruto.
- Caixas pequena e grande não adicionam tara.

### Pontos que exigem confirmação antes de automatizar

1. A faixa de 151–500 kg e 501–800 kg é calculada pelo peso líquido da mercadoria ou pelo peso bruto com tara?
2. Para cargas de até 150 kg, como escolher caixa pequena ou grande: vendedor escolhe, dimensões do produto determinam, ou o sistema pode misturar os dois tipos?
3. Como tratar carga acima de 800 kg: múltiplos paletes/caixotes, regra especial ou bloqueio para análise?
4. O intervalo até 150 kg inclui exatamente 150 kg? E como tratar valores fracionados entre 150 e 151 kg?
5. As dimensões fornecidas são dimensões externas finais da embalagem e a cubagem deve ser exatamente a informada?

## 4. Normalização da cotação

Cada resultado deve conter, quando fornecido pela API:
- Transportadora e serviço/modalidade.
- Valor total e moeda.
- Prazo estimado e unidade (dias úteis/corridos).
- Componentes do preço (frete peso, ad valorem, GRIS, pedágio, taxas, impostos etc.).
- Peso considerado, cubagem e fator de cubagem.
- Validade da proposta e restrições.
- Identificador da consulta e data/hora.
- Estado: cotado, não elegível, indisponível, erro ou timeout.

Nunca transformar falha de API em preço zero. Exibir falhas separadamente dos resultados válidos.

## 5. Auditoria de CT-e

- Ingerir XML de CT-e recebido na caixa de e-mail configurada.
- Validar estrutura e dados fiscais antes de processar.
- Identificar documento pela chave de acesso e relacionar à operação/cotação por CNPJ/CPF, remetente, destinatário, notas fiscais, datas, origem/destino e referências disponíveis.
- Comparar total e componentes discriminados.
- Tratar valores ausentes ou não comparáveis como “revisão necessária”, não como divergência automática.
- Permitir classificação: conciliado, divergência, revisão manual, sem cotação correspondente e duplicado.
- Guardar XML original e histórico de processamento com acesso restrito.

## 6. Perfis

- Vendedor: criar e consultar suas cotações.
- Gestor: consultar equipe, auditorias e relatórios.
- Administrador: configurar usuários, transportadoras, credenciais e regras.

Permissões devem ser aplicadas no backend/banco, não apenas ocultando botões na interface.

## 7. Critérios mínimos de qualidade

- Testes unitários do cálculo de embalagens, tara, peso bruto e cubagem.
- Testes do motor de elegibilidade com limites e exceções.
- Testes de timeout, indisponibilidade e resposta inválida de APIs.
- Testes de associação de CT-e e prevenção de duplicidade.
- Testes de autorização por perfil e isolamento de dados.
- Testes responsivos, acessibilidade e desempenho.
- Logs sem tokens, senhas ou dados pessoais desnecessários.
