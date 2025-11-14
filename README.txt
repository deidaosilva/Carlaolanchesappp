Leia-me / Instruções rápidas
Arquivos incluídos:
- index.html : página principal do cardápio
- style.css  : estilos
- app.js     : lógica do cardápio, envio para WhatsApp, geração de cupom
- ticket.html: template do cupom para impressão (formato térmico simples)
Como usar:
1) Extraia os arquivos para o diretório de um servidor (ou abra index.html localmente).
2) Edite MENU em app.js para ajustar itens, ingredientes e preços.
3) Ajuste SCHEDULE em app.js para os horários reais de funcionamento.
4) Verifique o número de WhatsApp (const WHATSAPP_NUMBER) se desejar alterar.
5) Ao finalizar, o cliente será levado para o WhatsApp com a mensagem formatada.
6) Use botão 'Imprimir pedido' para gerar cupom (ticket.html) pronto para imprimir em impressora térmica (Epson).
