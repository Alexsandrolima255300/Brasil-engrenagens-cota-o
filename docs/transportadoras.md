# Transportadoras — primeira etapa

Transportadoras informadas pela equipe como possuidoras de API:

| Transportadora | API informada | Integração no TMS |
|---|---|---|
| Camilo dos Santos | Sim | Pendente de implementação e validação |
| União Transportes | Sim | Pendente de implementação e validação |

A existência da API foi informada pela equipe, mas ainda não recebemos nem validamos documentação, endpoints, autenticação, credenciais, ambiente de homologação ou exemplos de resposta. Portanto, nenhuma das duas deve ser marcada como integração funcionando até passar por testes reais.

## Dados necessários de cada transportadora

- Documentação técnica e URLs de homologação e produção.
- Método de autenticação. Credenciais devem ser compartilhadas por canal seguro, nunca em commits ou código do frontend.
- Endpoint de cotação e parâmetros obrigatórios.
- Formato de origem e destino (CEP, cidade, código IBGE etc.).
- Modalidades e tipos de carga atendidos: carga batida e carga diversa.
- Limites de peso, dimensões, cubagem e regiões atendidas.
- Componentes do frete, prazo, validade e códigos de serviço retornados.
- Limites de requisição, timeout, códigos de erro e política de retentativa.
- Exemplos anonimizados de requisição e resposta.

## Critério para ativar no sistema

Uma transportadora só passa para “Ativa” depois de autenticar, realizar cotação de teste em homologação, validar valores/prazos e tratar respostas de erro e indisponibilidade.