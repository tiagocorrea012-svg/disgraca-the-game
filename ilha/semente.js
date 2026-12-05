// sala pela internet: o código da sala vira a semente da ilha (no servidor da rede local, este arquivo é substituído)
(function(){const s=(new URLSearchParams(location.search).get('sala')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);if(!s)return;let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);window.SALA=s;window.SEMENTE=(h>>>1)||1})();
