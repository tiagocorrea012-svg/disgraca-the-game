'use strict';
// Ícones dos materiais, das peças de equipamento e dos objetos do inventário.
const DESENHOS={
 carne:'<path fill="#8c3a3a" d="M6 12c3-8 17-9 20-2s-3 17-11 16S3 19 6 12z"/><circle fill="#e8dcc0" cx="13" cy="14" r="4"/>',
 osso:'<path fill="#e8dcc0" d="M5 22 19 8a4 4 0 1 1 5-5 4 4 0 1 1 5 5l-4 2-14 14a4 4 0 1 1-5 5 4 4 0 1 1-3-5z"/>',
 seda:'<circle fill="#3a3050" cx="16" cy="16" r="12"/><path fill="none" stroke="#a898d0" d="M6 12c8 6 14 6 21 1M5 19c8 5 15 4 22-2M11 6c-4 8-1 15 6 21"/>',
 ferro:'<path fill="#9a8478" d="M4 22 9 11h14l5 11z"/><path fill="#c8bcb0" d="M9 11h14l-3 5h-9z"/>',
 couro:'<path fill="#7a4a30" d="M8 4l8 4 8-4 3 8-3 5 4 9-8 2-4-3-4 3-8-2 4-9-3-5z"/>',
 essencia:'<path fill="#3cc8a0" d="M16 3l9 13-9 13-9-13z"/><circle fill="#d8fff0" cx="16" cy="16" r="3"/>',
 po:'<path fill="#b8c8ff" d="M5 27c2-9 7-13 11-13s9 4 11 13z"/><circle fill="#e8f0ff" cx="10" cy="9" r="2"/><circle fill="#e8f0ff" cx="20" cy="6" r="2.5"/><circle fill="#e8f0ff" cx="24" cy="13" r="1.6"/>',
 alma:'<path fill="#80e0ff" d="M16 3c7 5 10 10 9 17l-3 9-3-4-3 4-3-4-4 4-2-10c-1-8 3-13 9-16z"/><circle fill="#103040" cx="12" cy="15" r="2"/><circle fill="#103040" cx="20" cy="15" r="2"/>',
 cristal:'<path fill="#a050e0" d="M12 29 6 14l6-11 5 12zM17 29l3-18 7 7-5 11z"/>',
 sangue:'<path fill="#c01828" d="M16 2l10 12-4 15H10L6 14z"/><path fill="#ff6070" d="M16 2l3 13-9 14-4-15z"/>',
 selo:'<circle fill="#4a2a70" cx="16" cy="16" r="13"/><path fill="none" stroke="#e0c0ff" d="M16 6l6 18-15-11h18L10 24z"/>',
 selo_maior:'<circle fill="#7a4a10" cx="16" cy="16" r="14"/><circle fill="#d0a030" cx="16" cy="16" r="10"/><path fill="#3a2008" d="M16 7l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z"/>',
 nucleo:'<circle fill="#401008" cx="16" cy="16" r="13"/><circle fill="#ff5a18" cx="16" cy="16" r="7"/><path fill="#ffd060" d="M16 3l2 8-4 0zM16 29l-2-8h4zM3 16l8-2v4zM29 16l-8 2v-4z"/>',
 pocao:IC_POCAO,
 cabeca:'<path fill="#8a8a98" d="M6 19C6 9 10 4 16 4s10 5 10 15v7h-6v-7h-8v7H6z"/>',
 peito:'<path fill="#7a6a5a" d="M9 4l7 4 7-4 6 7-4 4v13H7V15l-4-4z"/>',
 botas:'<path fill="#6a4424" d="M10 3h9v15l9 6v5H10z"/><path fill="#3c2818" d="M10 26h18v3H10z"/>',
 amuleto:'<path fill="none" stroke="#d0b050" stroke-width="2" d="M7 3c0 9 5 12 9 14 4-2 9-5 9-14"/><path fill="#40b0c0" d="M16 16l6 7-6 7-6-7z"/>',
 anel:'<circle fill="none" stroke="#d0a840" stroke-width="4" cx="16" cy="20" r="8"/><path fill="#d03050" d="M16 3l5 5-5 6-5-6z"/>',
 lanterna:'<path fill="#6a6a78" d="M4 13h13v8H4z"/><path fill="#a8a8b8" d="M17 10l6-1v16l-6-1z"/><path fill="#ffe890" d="M24 11l6-5v22l-6-5z"/>',
 alma_lista:'<path fill="#c0a0ff" d="M16 4a10 10 0 0 1 10 10v14l-5-4-5 4-5-4-5 4V14A10 10 0 0 1 16 4z"/><circle fill="#201030" cx="12" cy="15" r="2"/><circle fill="#201030" cx="20" cy="15" r="2"/>'};
const icone=k=>'<span class="ico">'+svg(DESENHOS[k]||(ARMAS[k]&&ARMAS[k].ic)||DESENHOS.essencia)+'</span>';
const iconePeca=base=>icone(PECAS[base][1]==='arma'?base:PECAS[base][1]);
