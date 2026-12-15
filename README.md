# CRM SDR

Aplicativo web simples para organizar a prospecção de vendas (SDR): leads, retornos, histórico de contatos e relatório semanal.

Feito para resolver um problema real do dia a dia: acompanhar dezenas de empresas abordadas por LinkedIn, WhatsApp e e-mail sem perder nenhum retorno.

## O que ele faz

- Abas por urgência: Atrasados, Hoje, Novos, Retomar contato, Finalizados e Todos
- Contadores de leads atrasados e para hoje
- Busca por empresa, contato ou vaga
- Histórico datado de cada contato e próxima ação
- Cadastro, edição e exclusão de leads
- Visão de assinantes por plano e empresas fundadoras
- Relatório em PDF por período
- Dois níveis de acesso: Administração (vê tudo) e Colaborador (vê só os leads que cadastrou)

## Tecnologias

- HTML, CSS e JavaScript puro, em um único arquivo (`index.html`), sem framework
- Google Apps Script como servidor (`servidor-apps-script.gs`)
- Google Sheets como banco de dados

## Como rodar

### Demonstração
Abra o `index.html` no navegador. Sem servidor configurado, ele entra em modo demonstração com empresas fictícias. Use qualquer código de acesso para entrar.

### Com seus dados
1. Crie uma planilha no Google Sheets com as colunas do CRM.
2. Abra Extensões > Apps Script, cole o conteúdo de `servidor-apps-script.gs` e troque `PLANILHA_ID` pelo ID da sua planilha.
3. Nas propriedades do script, defina `CODIGO_ADMIN` e `CODIGO_EQUIPE`.
4. Publique como aplicativo da web e cole a URL gerada na tela de configuração do `index.html`.

## Segurança

Esta versão pública não contém dados reais, códigos de acesso nem endereços de servidor. Nunca publique o ID da sua planilha nem os códigos de acesso no GitHub.
