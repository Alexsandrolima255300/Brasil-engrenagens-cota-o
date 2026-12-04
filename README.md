# TMS Brasil Engrenagens

Sistema de gestão de transporte para centralizar cotações de frete de múltiplas transportadoras, aplicar regras de elegibilidade por modalidade e auditar CT-e recebidos por e-mail.

## Objetivos

- Reduzir o tempo de cotação para vendedores.
- Ampliar as opções de transportadoras e preços apresentadas ao cliente.
- Aplicar automaticamente regras de embalagem, peso, cubagem e modalidade.
- Comparar o frete cotado com o valor efetivamente cobrado no CT-e.
- Dar aos gestores visibilidade sobre custos, divergências e desempenho.

## Módulos previstos

1. Painel operacional.
2. Nova cotação e comparativo de transportadoras.
3. Histórico e acompanhamento de cotações.
4. Cadastro de transportadoras, modalidades, APIs e regras.
5. Motor de embalagem, peso bruto e cubagem.
6. Recepção e leitura de CT-e por e-mail.
7. Auditoria de valores e componentes do frete.
8. Relatórios e indicadores.
9. Usuários, perfis e permissões.

## Identidade visual

Paleta solicitada: amarelo, azul, verde e branco. Preservar a identidade já aprovada para Brasil Engrenagens: amarelo no destaque/cabeçalho, azul-escuro nos elementos estruturais, branco para leitura e verde para estados positivos. Não utilizar vermelho.

## Regras iniciais de embalagem

| Embalagem | Dimensões (A × L × C) | Cubagem | Limite informado | Tara |
|---|---:|---:|---:|---:|
| Caixa pequena | 10 × 20 × 20 cm | 0,0040 m³ | 15 kg | 0 kg |
| Caixa grande | 10 × 40 × 40 cm | 0,0160 m³ | 30 kg | 0 kg |
| Palete pequeno | 70 × 70 × 70 cm | 0,3430 m³ | 151–500 kg | 15 kg |
| Caixote grande | 70 × 70 × 100 cm | 0,4900 m³ | 501–800 kg | 30 kg |

Até 150 kg: volumes em caixas separadas. Acima de 150 kg: palete pequeno ou caixote grande, conforme a faixa de peso. O peso da embalagem deve ser somado ao peso da mercadoria para obter o peso bruto enviado à transportadora.

**Regras ainda precisam de validação operacional:** escolha entre caixa pequena/grande quando as dimensões da mercadoria não forem conhecidas; se as faixas 151–500 kg e 501–800 kg consideram peso líquido ou bruto; e tratamento de cargas acima de 800 kg. O sistema não deve presumir essas respostas.

## Princípios técnicos

- Não expor credenciais de APIs no navegador ou no repositório.
- Cada transportadora terá um adaptador de integração independente.
- Validar elegibilidade antes de disparar uma cotação.
- Registrar payloads normalizados, resposta, horário, duração e erros sem armazenar segredos.
- Preservar a cotação original para auditoria posterior.
- Comparar CT-e por identificadores fiscais e dados da operação, além do valor total.
- Manter trilha de auditoria para alterações de regras, cotações e decisões.
- Não marcar funcionalidades como prontas sem testes funcionais e de segurança.

## Integrações a definir

- Transportadoras e documentação/API de cada uma.
- Provedor da caixa de e-mail que receberá os CT-e.
- Projeto Supabase e ambiente Vercel a utilizar.
- Eventual integração com ERP/faturamento, se fizer parte do escopo.

## Estado do repositório

Este repositório foi criado vazio. Este commit inicial documenta o escopo e as regras fornecidas; a aplicação ainda não foi implementada nem implantada.
