/* ==========================================================================
   Catálogo editorial: 20 temas, 20 bolas de nieve (Perú incl. Arequipa,
   Mundo y Clásicas), 4 pedestales, 4 estilos de nieve, 5 placas, 20 mensajes
   de trabajo y 20 deseos.
   ========================================================================== */

export const DEFAULT_GOOGLE_CLIENT_ID =
  "640655920691-8prd2dn0dmf38tnok3gio3082dqirv2e.apps.googleusercontent.com";

export const THEMES = [
  {
    id: "invierno",
    name: "Noche de Invierno",
    swatch: "linear-gradient(135deg, hsl(206, 48%, 14%), hsl(42, 68%, 62%))",
    themeColor: "#101d28",
    sparkColors: ["#f2d38a", "#ffffff", "#d8e9f5", "#e4b961"]
  },
  {
    id: "nochebuena",
    name: "Nochebuena Clásica",
    swatch: "linear-gradient(135deg, hsl(350, 48%, 18%), hsl(39, 65%, 60%))",
    themeColor: "#291015",
    sparkColors: ["#f0c975", "#ffefd4", "#d98d84", "#f8e2b2"]
  },
  {
    id: "esmeralda",
    name: "Bosque Esmeralda",
    swatch: "linear-gradient(135deg, hsl(162, 46%, 14%), hsl(34, 62%, 66%))",
    themeColor: "#0e251e",
    sparkColors: ["#efd0a3", "#f6fffb", "#c2e0d4", "#d9a977"]
  },
  {
    id: "polar",
    name: "Alba Polar",
    swatch: "linear-gradient(135deg, hsl(214, 42%, 18%), hsl(178, 44%, 56%))",
    themeColor: "#14202f",
    sparkColors: ["#e8e0ad", "#ffffff", "#b8e6e2", "#cfe0f5"]
  },
  {
    id: "zafiro",
    name: "Zafiro de Medianoche",
    swatch: "linear-gradient(135deg, hsl(226, 52%, 14%), hsl(44, 58%, 68%))",
    themeColor: "#0c1427",
    sparkColors: ["#e2d49a", "#ffffff", "#c8d8f8", "#d4b56a"]
  },
  {
    id: "terracota",
    name: "Sillar y Terracota",
    swatch: "linear-gradient(135deg, hsl(14, 42%, 15%), hsl(38, 66%, 64%))",
    themeColor: "#281410",
    sparkColors: ["#e8c17a", "#fff3e0", "#df9a7e", "#f4dfc2"]
  },
  {
    id: "ciruela",
    name: "Ciruela Imperial",
    swatch: "linear-gradient(135deg, hsl(286, 36%, 14%), hsl(28, 56%, 68%))",
    themeColor: "#211228",
    sparkColors: ["#e8c2a0", "#fff5fb", "#d6bce0", "#d49b72"]
  },
  {
    id: "olivo",
    name: "Olivo Nocturno",
    swatch: "linear-gradient(135deg, hsl(94, 26%, 13%), hsl(44, 62%, 62%))",
    themeColor: "#171f12",
    sparkColors: ["#ebd07e", "#f9f8eb", "#cad4b4", "#d2b45a"]
  },
  {
    id: "petroleo",
    name: "Azul Petróleo",
    swatch: "linear-gradient(135deg, hsl(188, 46%, 12%), hsl(32, 62%, 64%))",
    themeColor: "#0c2023",
    sparkColors: ["#e8ba8a", "#f2fcfe", "#aed6dc", "#d49860"]
  },
  {
    id: "cacao",
    name: "Cacao y Canela",
    swatch: "linear-gradient(135deg, hsl(26, 36%, 13%), hsl(40, 68%, 64%))",
    themeColor: "#231710",
    sparkColors: ["#ecc67e", "#fff4e2", "#d8be9e", "#d4a456"]
  },
  {
    id: "indigo",
    name: "Índigo Andino",
    swatch: "linear-gradient(135deg, hsl(244, 38%, 14%), hsl(38, 66%, 66%))",
    themeColor: "#141126",
    sparkColors: ["#ecc884", "#f5f4ff", "#c8c4e8", "#d8a85e"]
  },
  {
    id: "granate",
    name: "Granate Reserva",
    swatch: "linear-gradient(135deg, hsl(336, 42%, 14%), hsl(42, 56%, 68%))",
    themeColor: "#260f19",
    sparkColors: ["#e6d09c", "#fff2f6", "#ddb4c4", "#cfa872"]
  },
  {
    id: "cipres",
    name: "Ciprés Alpino",
    swatch: "linear-gradient(135deg, hsl(144, 34%, 12%), hsl(44, 58%, 68%))",
    themeColor: "#0f2016",
    sparkColors: ["#e8d29c", "#f4fff7", "#b8d6c2", "#cfb26e"]
  },
  {
    id: "grafito",
    name: "Grafito y Oro",
    swatch: "linear-gradient(135deg, hsl(220, 12%, 14%), hsl(44, 66%, 64%))",
    themeColor: "#17191d",
    sparkColors: ["#ebd080", "#f8f9fa", "#d0d4dc", "#d4b054"]
  },
  {
    id: "turquesa",
    name: "Lago Titicaca",
    swatch: "linear-gradient(135deg, hsl(176, 48%, 12%), hsl(40, 62%, 64%))",
    themeColor: "#0c2220",
    sparkColors: ["#e8c682", "#f2fefd", "#b0ded9", "#cfa45a"]
  },
  {
    id: "cobre",
    name: "Cobre de Invierno",
    swatch: "linear-gradient(135deg, hsl(20, 38%, 14%), hsl(36, 58%, 70%))",
    themeColor: "#26160f",
    sparkColors: ["#edd0a6", "#fff5ea", "#e0beaa", "#d4a270"]
  },
  {
    id: "amatista",
    name: "Noche Amatista",
    swatch: "linear-gradient(135deg, hsl(264, 30%, 14%), hsl(44, 56%, 68%))",
    themeColor: "#1b1425",
    sparkColors: ["#e8d29e", "#f7f4ff", "#cfc4e2", "#ceb070"]
  },
  {
    id: "salvia",
    name: "Salvia y Nieve",
    swatch: "linear-gradient(135deg, hsl(152, 24%, 14%), hsl(28, 56%, 66%))",
    themeColor: "#15221c",
    sparkColors: ["#e6be9a", "#f4faf6", "#bed4c6", "#cc986e"]
  },
  {
    id: "marino",
    name: "Azul Marino Clásico",
    swatch: "linear-gradient(135deg, hsl(218, 54%, 13%), hsl(40, 66%, 62%))",
    themeColor: "#0b1423",
    sparkColors: ["#ecc478", "#f4f8ff", "#bacce8", "#d2a452"]
  },
  {
    id: "ebano",
    name: "Ébano y Champán",
    swatch: "linear-gradient(135deg, hsl(32, 16%, 13%), hsl(42, 54%, 70%))",
    themeColor: "#1b1814",
    sparkColors: ["#ead8ad", "#faf8f4", "#d8d0c4", "#cfba86"]
  }
];

export const GLOBE_CATEGORIES = [
  { id: "peru", label: "Perú" },
  { id: "mundo", label: "Monumentos del mundo" },
  { id: "clasica", label: "Clásicas navideñas" }
];

export const GLOBE_SCENES = [
  /* ===================== PERÚ (3) ===================== */
  {
    id: "machu-picchu",
    name: "Machu Picchu",
    location: "Cusco, Perú",
    category: "peru",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="mpGlow" cx="46%" cy="56%" r="48%">
            <stop offset="0%" stop-color="hsla(42, 92%, 70%, 0.34)"/>
            <stop offset="100%" stop-color="hsla(42, 92%, 70%, 0)"/>
          </radialGradient>
          <linearGradient id="mpMist" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="hsla(198, 42%, 88%, 0)"/>
            <stop offset="50%" stop-color="hsla(198, 42%, 88%, 0.34)"/>
            <stop offset="100%" stop-color="hsla(198, 42%, 88%, 0)"/>
          </linearGradient>
        </defs>
        <circle cx="52" cy="40" r="1.6" fill="#fff8de" opacity="0.9"/>
        <circle cx="52" cy="56" r="1.4" fill="#fff" opacity="0.82"/>
        <circle cx="44" cy="48" r="1.3" fill="#f3d68f" opacity="0.85"/>
        <circle cx="60" cy="47" r="1.2" fill="#fff" opacity="0.78"/>
        <circle cx="104" cy="28" r="1.5" fill="#f5dfa0" opacity="0.82"/>
        <circle cx="144" cy="34" r="1.3" fill="#fff" opacity="0.75"/>
        <circle cx="176" cy="52" r="1.2" fill="#f5dfa0" opacity="0.7"/>
        <circle cx="82" cy="54" r="1.1" fill="#fff" opacity="0.6"/>
        <circle cx="108" cy="116" r="68" fill="url(#mpGlow)"/>
        <path d="M-8 148 L30 92 L64 114 L98 78 L134 148 Z" fill="hsl(198, 30%, 24%)"/>
        <polygon points="98,78 86,98 100,101 110,94" fill="hsl(204, 42%, 90%)" opacity="0.65"/>
        <path d="M114 156 L142 74 Q154 46 164 60 L196 156 Z" fill="hsl(166, 32%, 21%)"/>
        <path d="M142 74 Q154 46 164 60 L172 90 L158 84 L151 94 L144 86 Z" fill="hsl(204, 38%, 92%)" opacity="0.82"/>
        <path d="M153 60 L166 146 L192 146 L164 60 Z" fill="hsl(164, 36%, 15%)" opacity="0.5"/>
        <g data-anim-role="actor">
          <rect x="0" y="96" width="220" height="30" fill="url(#mpMist)"/>
        </g>
        <path d="M-10 144 Q46 126 112 138 Q166 148 230 134 L230 225 L-10 225 Z" fill="hsl(154, 34%, 25%)"/>
        <path d="M12 152 Q66 136 126 148 Q174 156 226 146 L226 160 L12 164 Z" fill="hsl(152, 32%, 30%)"/>
        <path d="M18 150 Q68 136 126 147" fill="none" stroke="hsl(36, 26%, 72%)" stroke-width="2.2"/>
        <path d="M8 160 Q70 146 142 158" fill="none" stroke="hsl(36, 26%, 74%)" stroke-width="2.2"/>
        <path d="M16 168 Q78 156 156 166" fill="none" stroke="hsl(202, 42%, 93%)" stroke-width="2.2" opacity="0.85"/>
        <g>
          <rect x="34" y="114" width="26" height="17" fill="hsl(36, 18%, 68%)"/>
          <polygon points="31,115 47,100 63,115" fill="hsl(36, 30%, 88%)"/>
          <polygon points="34,115 47,103 60,115" fill="hsl(32, 26%, 46%)" opacity="0.4"/>
          <polygon points="43,131 44.5,121 49.5,121 51,131" fill="hsl(40, 96%, 70%)"/>
          <rect x="70" y="122" width="38" height="18" fill="hsl(36, 16%, 64%)"/>
          <polygon points="68,123 89,109 110,123" fill="hsl(36, 24%, 76%)"/>
          <polygon points="78,140 79.5,129 84.5,129 86,140" fill="hsl(40, 96%, 70%)"/>
          <polygon points="93,140 94.5,129 99.5,129 101,140" fill="hsl(40, 96%, 70%)"/>
          <rect x="114" y="128" width="28" height="14" fill="hsl(36, 15%, 58%)"/>
          <rect x="120" y="132" width="5" height="6" fill="hsl(40, 96%, 72%)"/>
          <rect x="131" y="132" width="5" height="6" fill="hsl(40, 96%, 72%)"/>
          <path d="M70 122 L108 122 M114 128 L142 128" stroke="hsl(204, 48%, 95%)" stroke-width="1.8" stroke-linecap="round"/>
        </g>
        <path d="M89 88l1.6 4.8 5 .1-4 3 1.5 4.8-4.1-2.9-4.1 2.9 1.5-4.8-4-3 5-.1L89 88z" fill="hsl(42, 92%, 74%)"/>
        <path d="M-10 168 Q62 152 126 164 Q180 174 230 158 L230 225 L-10 225 Z" fill="hsl(204, 38%, 94%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(204, 44%, 98%)"/>
      </svg>`
  },
  {
    id: "cusco",
    name: "Plaza de Armas de Cusco",
    location: "Cusco, Perú",
    category: "peru",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="cuscoGlow" cx="50%" cy="62%" r="48%">
            <stop offset="0%" stop-color="hsla(38, 94%, 68%, 0.42)"/>
            <stop offset="100%" stop-color="hsla(38, 94%, 68%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="48" cy="42" r="1.4" fill="#fff" opacity="0.82"/>
        <circle cx="88" cy="28" r="1.3" fill="#f7dfa4" opacity="0.85"/>
        <circle cx="140" cy="30" r="1.5" fill="#fff" opacity="0.78"/>
        <circle cx="172" cy="48" r="1.2" fill="#f7dfa4" opacity="0.72"/>
        <circle cx="110" cy="126" r="70" fill="url(#cuscoGlow)"/>
        <path d="M-10 144 Q42 96 98 118 Q154 90 230 132 L230 180 L-10 180 Z" fill="hsl(214, 28%, 22%)"/>
        <path d="M18 118 L42 104 L62 116 M142 112 L166 98 L190 116" fill="none" stroke="hsl(204, 42%, 90%)" stroke-width="2" opacity="0.55"/>
        <rect x="14" y="132" width="44" height="28" fill="hsl(28, 30%, 56%)"/>
        <rect x="162" y="132" width="44" height="28" fill="hsl(28, 30%, 56%)"/>
        <polygon points="10,132 58,132 54,124 14,124" fill="hsl(14, 48%, 38%)"/>
        <polygon points="162,132 210,132 206,124 166,124" fill="hsl(14, 48%, 38%)"/>
        <path d="M22 160 V146 A6 6 0 0 1 34 146 V160 M40 160 V146 A6 6 0 0 1 52 146 V160" fill="hsl(38, 92%, 68%)" opacity="0.72"/>
        <path d="M168 160 V146 A6 6 0 0 1 180 146 V160 M186 160 V146 A6 6 0 0 1 198 146 V160" fill="hsl(38, 92%, 68%)" opacity="0.72"/>
        <g>
          <rect x="58" y="106" width="104" height="54" fill="hsl(28, 34%, 58%)"/>
          <rect x="82" y="96" width="56" height="64" fill="hsl(28, 36%, 64%)"/>
          <path d="M84 96 Q110 80 136 96 Z" fill="hsl(28, 34%, 58%)"/>
          <rect x="56" y="76" width="24" height="84" fill="hsl(26, 34%, 54%)"/>
          <rect x="54" y="74" width="28" height="4" fill="hsl(34, 38%, 74%)"/>
          <path d="M59 74 A9 11 0 0 1 77 74 Z" fill="hsl(16, 46%, 40%)"/>
          <path d="M68 56 V64 M65 59 H71" stroke="hsl(42, 82%, 72%)" stroke-width="1.4"/>
          <path d="M63 94 V86 A5 5 0 0 1 73 86 V94 Z" fill="hsl(40, 94%, 72%)"/>
          <rect x="140" y="76" width="24" height="84" fill="hsl(26, 34%, 54%)"/>
          <rect x="138" y="74" width="28" height="4" fill="hsl(34, 38%, 74%)"/>
          <path d="M143 74 A9 11 0 0 1 161 74 Z" fill="hsl(16, 46%, 40%)"/>
          <path d="M152 56 V64 M149 59 H155" stroke="hsl(42, 82%, 72%)" stroke-width="1.4"/>
          <path d="M147 94 V86 A5 5 0 0 1 157 86 V94 Z" fill="hsl(40, 94%, 72%)"/>
          <circle cx="110" cy="112" r="6" fill="hsl(40, 96%, 76%)"/>
          <path d="M101 160 V136 A9 9 0 0 1 119 136 V160 Z" fill="hsl(38, 94%, 72%)"/>
          <path d="M86 160 V142 A5.5 5.5 0 0 1 97 142 V160 Z" fill="hsl(38, 90%, 66%)"/>
          <path d="M123 160 V142 A5.5 5.5 0 0 1 134 142 V160 Z" fill="hsl(38, 90%, 66%)"/>
          <line x1="54" y1="74" x2="82" y2="74" stroke="hsl(40, 50%, 96%)" stroke-width="1.8"/>
          <line x1="138" y1="74" x2="166" y2="74" stroke="hsl(40, 50%, 96%)" stroke-width="1.8"/>
        </g>
        <g data-anim-role="actor">
          <path d="M32 134 Q60 144 84 134 M136 134 Q162 144 188 134" fill="none" stroke="hsl(42, 92%, 74%)" stroke-width="1.4" stroke-dasharray="2 3"/>
          <polygon points="100,166 110,140 120,166" fill="hsl(154, 48%, 22%)"/>
          <polygon points="103,154 110,134 117,154" fill="hsl(154, 48%, 27%)"/>
          <circle cx="110" cy="132" r="2.6" fill="hsl(44, 96%, 76%)"/>
          <circle cx="107" cy="148" r="1.5" fill="hsl(4, 72%, 56%)"/>
          <circle cx="113" cy="154" r="1.5" fill="hsl(44, 92%, 74%)"/>
          <circle cx="105" cy="160" r="1.5" fill="hsl(44, 92%, 74%)"/>
        </g>
        <path d="M-10 164 Q60 154 110 162 Q166 170 230 158 L230 225 L-10 225 Z" fill="hsl(38, 42%, 95%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(38, 48%, 98%)"/>
      </svg>`
  },
  {
    id: "lima-barranco",
    name: "Puente de los Suspiros",
    location: "Lima, Perú",
    category: "peru",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="limaGlow" cx="50%" cy="54%" r="48%">
            <stop offset="0%" stop-color="hsla(36, 96%, 72%, 0.48)"/>
            <stop offset="55%" stop-color="hsla(34, 86%, 62%, 0.16)"/>
            <stop offset="100%" stop-color="hsla(34, 86%, 62%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="158" cy="46" r="14" fill="hsl(44, 76%, 88%)" opacity="0.92"/>
        <circle cx="164" cy="42" r="12" fill="hsl(209, 48%, 16%)"/>
        <circle cx="48" cy="40" r="1.4" fill="#fff" opacity="0.8"/>
        <circle cx="94" cy="28" r="1.3" fill="#f6dfa0" opacity="0.82"/>
        <circle cx="126" cy="42" r="1.2" fill="#fff" opacity="0.72"/>
        <rect x="0" y="138" width="220" height="32" fill="hsl(206, 44%, 22%)"/>
        <path d="M88 148 H134 M96 154 H126" stroke="hsla(44, 84%, 82%, 0.42)" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="110" cy="116" r="64" fill="url(#limaGlow)"/>
        <path d="M-8 104 H58 V176 H-8 Z" fill="hsl(26, 26%, 32%)"/>
        <path d="M162 104 H228 V176 H162 Z" fill="hsl(26, 26%, 32%)"/>
        <rect x="14" y="76" width="42" height="36" fill="hsl(36, 44%, 76%)"/>
        <rect x="12" y="72" width="46" height="5" fill="hsl(14, 48%, 40%)"/>
        <rect x="22" y="84" width="9" height="14" rx="4" fill="hsl(40, 96%, 72%)"/>
        <rect x="38" y="84" width="9" height="14" rx="4" fill="hsl(40, 96%, 72%)"/>
        <rect x="164" y="82" width="38" height="30" fill="hsl(34, 38%, 68%)"/>
        <polygon points="162,82 183,68 204,82" fill="hsl(14, 46%, 38%)"/>
        <rect x="176" y="90" width="9" height="12" rx="4" fill="hsl(40, 96%, 72%)"/>
        <polygon points="84,174 100,138 120,138 136,174" fill="hsl(214, 18%, 38%)"/>
        <g>
          <rect x="64" y="122" width="6" height="46" fill="hsl(16, 42%, 26%)"/>
          <rect x="150" y="122" width="6" height="46" fill="hsl(16, 42%, 26%)"/>
          <path d="M70 134 L86 122 M150 134 L134 122" stroke="hsl(16, 42%, 26%)" stroke-width="3.5"/>
          <rect x="44" y="118" width="132" height="8" rx="1.5" fill="hsl(14, 52%, 34%)"/>
          <rect x="44" y="104" width="132" height="3.2" fill="hsl(14, 56%, 40%)"/>
          <path d="M52 106 V118 M68 106 V118 M84 106 V118 M100 106 V118 M116 106 V118 M132 106 V118 M148 106 V118 M164 106 V118" stroke="hsl(14, 48%, 32%)" stroke-width="2.2"/>
          <path d="M52 107 L68 117 M68 107 L52 117 M84 107 L100 117 M100 107 L84 117 M116 107 L132 117 M132 107 L116 117 M148 107 L164 117 M164 107 L148 117" stroke="hsl(16, 44%, 28%)" stroke-width="1.2"/>
        </g>
        <g data-anim-role="actor">
          <path d="M48 105 Q78 114 110 105 Q142 114 172 105" fill="none" stroke="hsl(42, 94%, 76%)" stroke-width="1.3"/>
          <circle cx="66" cy="109" r="1.8" fill="#ffe79c"/>
          <circle cx="88" cy="109" r="1.8" fill="#ffe79c"/>
          <circle cx="110" cy="105" r="2" fill="#fff4cc"/>
          <circle cx="132" cy="109" r="1.8" fill="#ffe79c"/>
          <circle cx="154" cy="109" r="1.8" fill="#ffe79c"/>
          <rect x="75" y="88" width="2.4" height="17" fill="hsl(210, 22%, 16%)"/>
          <circle cx="76.2" cy="86" r="9" fill="hsla(40, 98%, 74%, 0.42)"/>
          <circle cx="76.2" cy="86" r="3.2" fill="hsl(44, 98%, 82%)"/>
          <rect x="142.6" y="88" width="2.4" height="17" fill="hsl(210, 22%, 16%)"/>
          <circle cx="143.8" cy="86" r="9" fill="hsla(40, 98%, 74%, 0.42)"/>
          <circle cx="143.8" cy="86" r="3.2" fill="hsl(44, 98%, 82%)"/>
        </g>
        <circle cx="46" cy="154" r="14" fill="hsl(158, 38%, 22%)"/>
        <circle cx="42" cy="148" r="4" fill="hsl(338, 62%, 48%)"/>
        <circle cx="52" cy="150" r="3.2" fill="hsl(338, 62%, 52%)"/>
        <circle cx="174" cy="154" r="14" fill="hsl(158, 38%, 22%)"/>
        <circle cx="170" cy="148" r="3.8" fill="hsl(338, 62%, 48%)"/>
        <circle cx="180" cy="150" r="3.2" fill="hsl(338, 62%, 52%)"/>
        <path d="M-10 166 Q60 156 110 164 Q166 172 230 158 L230 225 L-10 225 Z" fill="hsl(204, 38%, 94%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(204, 44%, 98%)"/>
      </svg>`
  },

  /* ===================== MONUMENTOS DEL MUNDO (5) ===================== */
  {
    id: "paris-eiffel",
    name: "Torre Eiffel",
    location: "París, Francia",
    category: "mundo",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="eiffelGlow" cx="50%" cy="54%" r="44%">
            <stop offset="0%" stop-color="hsla(42, 96%, 72%, 0.45)"/>
            <stop offset="55%" stop-color="hsla(40, 86%, 62%, 0.14)"/>
            <stop offset="100%" stop-color="hsla(40, 86%, 62%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="164" cy="48" r="13" fill="hsl(44, 78%, 90%)" opacity="0.92"/>
        <circle cx="169" cy="44" r="11" fill="hsl(212, 46%, 16%)"/>
        <circle cx="52" cy="38" r="1.4" fill="#fff" opacity="0.82"/>
        <circle cx="76" cy="56" r="1.2" fill="#f7dfa4" opacity="0.78"/>
        <circle cx="136" cy="32" r="1.3" fill="#fff" opacity="0.76"/>
        <circle cx="44" cy="76" r="1.1" fill="#f7dfa4" opacity="0.65"/>
        <circle cx="110" cy="112" r="66" fill="url(#eiffelGlow)"/>
        <g fill="hsl(32, 24%, 24%)" stroke="hsl(36, 36%, 44%)" stroke-width="1">
          <rect x="108.8" y="34" width="2.4" height="16" stroke="none" fill="hsl(42, 86%, 72%)"/>
          <polygon points="106,50 114,50 119,102 101,102"/>
          <rect x="97" y="100" width="26" height="5" rx="1"/>
          <polygon points="100,105 120,105 130,126 90,126"/>
          <rect x="86" y="125" width="48" height="6" rx="1"/>
          <path d="M88 131 L72 166 H87 Q96 146 110 146 Q124 146 133 166 H148 L132 131 Z"/>
        </g>
        <g stroke="hsl(42, 76%, 70%)" stroke-width="0.8" opacity="0.65">
          <line x1="104" y1="68" x2="116" y2="76"/>
          <line x1="116" y1="68" x2="104" y2="76"/>
          <line x1="102" y1="86" x2="118" y2="96"/>
          <line x1="118" y1="86" x2="102" y2="96"/>
          <line x1="94" y1="112" x2="126" y2="122"/>
          <line x1="126" y1="112" x2="94" y2="122"/>
        </g>
        <g data-anim-role="actor" fill="#fff2b8">
          <circle cx="110" cy="34" r="2.6"/>
          <circle cx="110" cy="60" r="1.5"/>
          <circle cx="107" cy="78" r="1.4"/>
          <circle cx="114" cy="88" r="1.6"/>
          <circle cx="102" cy="102" r="1.5"/>
          <circle cx="118" cy="102" r="1.5"/>
          <circle cx="94" cy="128" r="1.6"/>
          <circle cx="110" cy="128" r="1.8"/>
          <circle cx="126" cy="128" r="1.6"/>
          <circle cx="85" cy="148" r="1.5"/>
          <circle cx="135" cy="148" r="1.5"/>
        </g>
        <g fill="hsl(198, 34%, 22%)">
          <polygon points="28,162 42,126 56,162"/>
          <polygon points="164,162 178,126 192,162"/>
        </g>
        <g fill="hsl(204, 42%, 94%)" opacity="0.9">
          <polygon points="42,126 36,139 48,139"/>
          <polygon points="178,126 172,139 184,139"/>
        </g>
        <rect x="61" y="142" width="2" height="20" fill="hsl(214, 24%, 18%)"/>
        <circle cx="62" cy="141" r="6" fill="hsla(42, 96%, 76%, 0.42)"/>
        <circle cx="62" cy="141" r="2.2" fill="#fff2b8"/>
        <rect x="157" y="142" width="2" height="20" fill="hsl(214, 24%, 18%)"/>
        <circle cx="158" cy="141" r="6" fill="hsla(42, 96%, 76%, 0.42)"/>
        <circle cx="158" cy="141" r="2.2" fill="#fff2b8"/>
        <path d="M-10 164 Q56 154 110 162 Q168 170 230 156 L230 225 L-10 225 Z" fill="hsl(206, 40%, 95%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(206, 46%, 98%)"/>
      </svg>`
  },
  {
    id: "roma-coliseo",
    name: "Coliseo Romano",
    location: "Roma, Italia",
    category: "mundo",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="coliseoGlow" cx="50%" cy="62%" r="46%">
            <stop offset="0%" stop-color="hsla(36, 94%, 66%, 0.45)"/>
            <stop offset="100%" stop-color="hsla(36, 94%, 66%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="56" cy="38" r="1.4" fill="#fff" opacity="0.82"/>
        <circle cx="106" cy="28" r="1.3" fill="#f7dfa4" opacity="0.84"/>
        <circle cx="156" cy="38" r="1.5" fill="#fff" opacity="0.76"/>
        <circle cx="178" cy="64" r="1.1" fill="#f7dfa4" opacity="0.68"/>
        <ellipse cx="110" cy="134" rx="74" ry="44" fill="url(#coliseoGlow)"/>
        <g fill="hsl(158, 36%, 20%)">
          <ellipse cx="32" cy="136" rx="7" ry="26"/>
          <ellipse cx="188" cy="136" rx="7" ry="26"/>
          <ellipse cx="176" cy="144" rx="5.5" ry="20"/>
        </g>
        <path d="M28 118 Q32 108 36 118 M184 118 Q188 108 192 118" fill="hsl(204, 42%, 94%)" opacity="0.85"/>
        <path d="M40 160 V90 Q90 84 128 90 V106 H148 V118 H178 V160 Z" fill="hsl(34, 34%, 72%)"/>
        <path d="M128 106 H148 V118 H178 V160 H128 Z" fill="hsl(32, 28%, 62%)"/>
        <path d="M38 106 H129 M38 123 H179 M38 141 H179" stroke="hsl(36, 40%, 84%)" stroke-width="2.2"/>
        <path d="M40 90 Q86 84 128 90" fill="none" stroke="hsl(204, 48%, 96%)" stroke-width="2"/>
        <g data-anim-role="actor">
          <g fill="hsl(38, 92%, 68%)">
            <path d="M48 104 V96 A4 4 0 0 1 56 96 V104 Z"/>
            <path d="M64 104 V96 A4 4 0 0 1 72 96 V104 Z"/>
            <path d="M80 104 V96 A4 4 0 0 1 88 96 V104 Z"/>
            <path d="M96 104 V96 A4 4 0 0 1 104 96 V104 Z"/>
            <path d="M112 104 V96 A4 4 0 0 1 120 96 V104 Z"/>
          </g>
          <g fill="hsl(38, 94%, 70%)">
            <path d="M48 121 V112 A4 4 0 0 1 56 112 V121 Z"/>
            <path d="M64 121 V112 A4 4 0 0 1 72 112 V121 Z"/>
            <path d="M80 121 V112 A4 4 0 0 1 88 112 V121 Z"/>
            <path d="M96 121 V112 A4 4 0 0 1 104 112 V121 Z"/>
            <path d="M112 121 V112 A4 4 0 0 1 120 112 V121 Z"/>
            <path d="M128 121 V112 A4 4 0 0 1 136 112 V121 Z"/>
          </g>
          <g fill="hsl(36, 94%, 68%)">
            <path d="M48 139 V129 A4 4 0 0 1 56 129 V139 Z"/>
            <path d="M64 139 V129 A4 4 0 0 1 72 129 V139 Z"/>
            <path d="M80 139 V129 A4 4 0 0 1 88 129 V139 Z"/>
            <path d="M96 139 V129 A4 4 0 0 1 104 129 V139 Z"/>
            <path d="M112 139 V129 A4 4 0 0 1 120 129 V139 Z"/>
            <path d="M128 139 V129 A4 4 0 0 1 136 129 V139 Z"/>
            <path d="M144 139 V129 A4 4 0 0 1 152 129 V139 Z"/>
            <path d="M160 139 V129 A4 4 0 0 1 168 129 V139 Z"/>
          </g>
          <g fill="hsl(34, 88%, 58%)">
            <path d="M48 158 V147 A4 4 0 0 1 56 147 V158 Z"/>
            <path d="M64 158 V147 A4 4 0 0 1 72 147 V158 Z"/>
            <path d="M80 158 V147 A4 4 0 0 1 88 147 V158 Z"/>
            <path d="M96 158 V147 A4 4 0 0 1 104 147 V158 Z"/>
            <path d="M112 158 V147 A4 4 0 0 1 120 147 V158 Z"/>
            <path d="M128 158 V147 A4 4 0 0 1 136 147 V158 Z"/>
            <path d="M144 158 V147 A4 4 0 0 1 152 147 V158 Z"/>
            <path d="M160 158 V147 A4 4 0 0 1 168 147 V158 Z"/>
          </g>
          <polygon points="150,166 161,138 172,166" fill="hsl(154, 48%, 22%)"/>
          <circle cx="161" cy="136" r="2.6" fill="hsl(44, 96%, 76%)"/>
          <circle cx="157" cy="152" r="1.5" fill="hsl(4, 74%, 56%)"/>
          <circle cx="164" cy="156" r="1.5" fill="hsl(44, 92%, 74%)"/>
        </g>
        <path d="M-10 164 Q60 154 114 162 Q170 170 230 156 L230 225 L-10 225 Z" fill="hsl(38, 42%, 95%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(38, 48%, 98%)"/>
      </svg>`
  },
  {
    id: "japon-fuji",
    name: "Monte Fuji y Pagoda",
    location: "Japón",
    category: "mundo",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="fujiGlow" cx="38%" cy="32%" r="42%">
            <stop offset="0%" stop-color="hsla(44, 88%, 90%, 0.72)"/>
            <stop offset="50%" stop-color="hsla(44, 72%, 80%, 0.18)"/>
            <stop offset="100%" stop-color="hsla(44, 72%, 80%, 0)"/>
          </radialGradient>
        </defs>
        <g data-anim-role="actor">
          <circle cx="84" cy="64" r="56" fill="url(#fujiGlow)"/>
        </g>
        <circle cx="84" cy="64" r="22" fill="hsl(44, 78%, 92%)"/>
        <circle cx="44" cy="46" r="1.4" fill="#fff" opacity="0.82"/>
        <circle cx="144" cy="34" r="1.5" fill="#f7dfa4" opacity="0.82"/>
        <circle cx="174" cy="56" r="1.2" fill="#fff" opacity="0.7"/>
        <path d="M-6 158 Q52 128 78 76 L98 76 Q124 128 182 158 Z" fill="hsl(216, 34%, 30%)"/>
        <path d="M78 76 L98 76 L112 104 L102 98 L95 107 L88 99 L81 108 L73 100 L64 104 Z" fill="hsl(206, 48%, 97%)"/>
        <path d="M-10 158 Q56 142 116 152 Q174 162 230 146 L230 225 L-10 225 Z" fill="hsl(206, 36%, 90%)"/>
        <g fill="hsl(168, 40%, 19%)">
          <polygon points="24,160 40,122 56,160"/>
          <polygon points="44,162 58,132 72,162"/>
        </g>
        <g fill="hsl(204, 46%, 95%)" opacity="0.9">
          <polygon points="40,122 34,135 46,135"/>
          <polygon points="58,132 53,142 63,142"/>
        </g>
        <g>
          <rect x="148.8" y="48" width="2.4" height="19" fill="hsl(42, 76%, 68%)"/>
          <circle cx="150" cy="56" r="2.2" fill="hsl(42, 82%, 74%)"/>
          <polygon points="134,74 150,65 166,74" fill="hsl(214, 24%, 20%)"/>
          <path d="M135 73 L150 65.5 L165 73" fill="none" stroke="hsl(204, 48%, 96%)" stroke-width="1.6"/>
          <rect x="140" y="74" width="20" height="10" fill="hsl(354, 66%, 40%)"/>
          <rect x="147" y="76" width="6" height="6" fill="hsl(42, 96%, 74%)"/>
          <polygon points="131,91 150,83 169,91" fill="hsl(214, 24%, 20%)"/>
          <path d="M132 90 L150 83.5 L168 90" fill="none" stroke="hsl(204, 48%, 96%)" stroke-width="1.6"/>
          <rect x="138" y="91" width="24" height="11" fill="hsl(354, 66%, 38%)"/>
          <rect x="146.5" y="93.5" width="7" height="6" fill="hsl(42, 96%, 74%)"/>
          <polygon points="128,110 150,101 172,110" fill="hsl(214, 24%, 20%)"/>
          <path d="M129 109 L150 101.5 L171 109" fill="none" stroke="hsl(204, 48%, 96%)" stroke-width="1.6"/>
          <rect x="136" y="110" width="28" height="12" fill="hsl(354, 64%, 38%)"/>
          <rect x="143" y="113" width="5" height="6" fill="hsl(42, 96%, 74%)"/>
          <rect x="152" y="113" width="5" height="6" fill="hsl(42, 96%, 74%)"/>
          <polygon points="124,130 150,120 176,130" fill="hsl(214, 24%, 20%)"/>
          <path d="M125 129 L150 120.5 L175 129" fill="none" stroke="hsl(204, 48%, 96%)" stroke-width="1.6"/>
          <rect x="134" y="130" width="32" height="13" fill="hsl(354, 64%, 36%)"/>
          <rect x="141" y="133" width="5.5" height="7" fill="hsl(42, 96%, 74%)"/>
          <rect x="153.5" y="133" width="5.5" height="7" fill="hsl(42, 96%, 74%)"/>
          <polygon points="120,151 150,141 180,151" fill="hsl(214, 24%, 20%)"/>
          <path d="M121 150 L150 141.5 L179 150" fill="none" stroke="hsl(204, 48%, 96%)" stroke-width="1.8"/>
          <rect x="132" y="151" width="36" height="14" fill="hsl(354, 62%, 34%)"/>
          <rect x="146" y="154" width="8" height="11" fill="hsl(42, 96%, 76%)"/>
        </g>
        <path d="M-10 166 Q60 154 120 164 Q178 172 230 156 L230 225 L-10 225 Z" fill="hsl(206, 42%, 96%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(206, 48%, 98%)"/>
      </svg>`
  },
  {
    id: "ny-navidad",
    name: "Nueva York en Navidad",
    location: "Nueva York, EE. UU.",
    category: "mundo",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="nyGlow" cx="50%" cy="56%" r="44%">
            <stop offset="0%" stop-color="hsla(42, 96%, 72%, 0.44)"/>
            <stop offset="100%" stop-color="hsla(42, 96%, 72%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="44" cy="40" r="1.4" fill="#fff" opacity="0.82"/>
        <circle cx="88" cy="28" r="1.3" fill="#f7dfa4" opacity="0.8"/>
        <circle cx="152" cy="34" r="1.5" fill="#fff" opacity="0.78"/>
        <circle cx="176" cy="54" r="1.2" fill="#f7dfa4" opacity="0.72"/>
        <circle cx="110" cy="118" r="68" fill="url(#nyGlow)"/>
        <g fill="hsl(214, 30%, 20%)">
          <rect x="26" y="96" width="24" height="62"/>
          <rect x="52" y="74" width="28" height="84"/>
          <rect x="58" y="60" width="16" height="16"/>
          <rect x="63" y="48" width="6" height="14"/>
          <rect x="65.2" y="34" width="1.6" height="16" fill="hsl(42, 82%, 74%)"/>
          <rect x="86" y="68" width="46" height="90" fill="hsl(214, 28%, 17%)"/>
          <rect x="94" y="56" width="30" height="14" fill="hsl(214, 28%, 17%)"/>
          <rect x="138" y="80" width="28" height="78"/>
          <polygon points="144,80 152,58 160,80"/>
          <rect x="168" y="102" width="26" height="56"/>
        </g>
        <g fill="hsl(42, 92%, 74%)" opacity="0.82">
          <rect x="32" y="106" width="3" height="4"/><rect x="40" y="106" width="3" height="4"/>
          <rect x="32" y="118" width="3" height="4"/><rect x="40" y="128" width="3" height="4"/>
          <rect x="58" y="82" width="3.5" height="4.5"/><rect x="68" y="82" width="3.5" height="4.5"/>
          <rect x="58" y="94" width="3.5" height="4.5"/><rect x="68" y="94" width="3.5" height="4.5"/>
          <rect x="58" y="106" width="3.5" height="4.5"/><rect x="68" y="116" width="3.5" height="4.5"/>
          <rect x="144" y="90" width="3.5" height="4.5"/><rect x="155" y="90" width="3.5" height="4.5"/>
          <rect x="144" y="104" width="3.5" height="4.5"/><rect x="155" y="116" width="3.5" height="4.5"/>
          <rect x="174" y="112" width="3" height="4"/><rect x="182" y="122" width="3" height="4"/>
        </g>
        <ellipse cx="110" cy="162" rx="68" ry="14" fill="hsl(200, 56%, 86%)" stroke="hsl(42, 74%, 66%)" stroke-width="2"/>
        <ellipse cx="110" cy="162" rx="54" ry="8" fill="hsl(202, 70%, 94%)" opacity="0.72"/>
        <g data-anim-role="actor">
          <polygon points="82,154 110,110 138,154" fill="hsl(154, 48%, 20%)"/>
          <polygon points="88,134 110,94 132,134" fill="hsl(154, 48%, 24%)"/>
          <polygon points="94,114 110,80 126,114" fill="hsl(154, 46%, 29%)"/>
          <path d="M110 66l2.4 6.6 7 .2-5.5 4.2 2 6.8-5.9-4-5.9 4 2-6.8-5.5-4.2 7-.2L110 66z" fill="hsl(44, 96%, 76%)"/>
          <path d="M95 110 Q110 118 125 110 M89 130 Q110 140 131 130 M84 148 Q110 156 136 148" fill="none" stroke="hsl(42, 92%, 74%)" stroke-width="1.3"/>
          <circle cx="104" cy="102" r="2" fill="hsl(4, 76%, 56%)"/>
          <circle cx="116" cy="106" r="2" fill="hsl(44, 96%, 78%)"/>
          <circle cx="98" cy="124" r="2.2" fill="hsl(44, 96%, 78%)"/>
          <circle cx="112" cy="122" r="2.2" fill="hsl(4, 76%, 56%)"/>
          <circle cx="122" cy="126" r="2" fill="hsl(200, 88%, 82%)"/>
          <circle cx="93" cy="142" r="2.2" fill="hsl(4, 76%, 56%)"/>
          <circle cx="108" cy="144" r="2.2" fill="hsl(44, 96%, 78%)"/>
          <circle cx="124" cy="143" r="2.2" fill="hsl(4, 76%, 56%)"/>
        </g>
        <ellipse cx="110" cy="188" rx="92" ry="24" fill="hsl(206, 46%, 98%)"/>
      </svg>`
  },
  {
    id: "londres-bigben",
    name: "Big Ben y Londres",
    location: "Londres, Reino Unido",
    category: "mundo",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="bigbenGlow" cx="62%" cy="40%" r="36%">
            <stop offset="0%" stop-color="hsla(42, 96%, 76%, 0.56)"/>
            <stop offset="100%" stop-color="hsla(42, 96%, 76%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="40" r="1.4" fill="#fff" opacity="0.82"/>
        <circle cx="92" cy="30" r="1.2" fill="#f7dfa4" opacity="0.82"/>
        <circle cx="168" cy="44" r="1.5" fill="#fff" opacity="0.74"/>
        <circle cx="136" cy="84" r="46" fill="url(#bigbenGlow)"/>
        <g fill="hsl(32, 26%, 36%)">
          <rect x="26" y="114" width="94" height="34"/>
          <polygon points="34,114 40,94 46,114"/>
          <polygon points="74,114 82,88 90,114"/>
          <polygon points="104,114 110,98 116,114"/>
        </g>
        <g fill="hsl(42, 92%, 72%)" opacity="0.75">
          <rect x="36" y="124" width="5" height="10" rx="2"/>
          <rect x="50" y="124" width="5" height="10" rx="2"/>
          <rect x="64" y="124" width="5" height="10" rx="2"/>
          <rect x="78" y="124" width="5" height="10" rx="2"/>
          <rect x="92" y="124" width="5" height="10" rx="2"/>
          <rect x="106" y="124" width="5" height="10" rx="2"/>
        </g>
        <g>
          <rect x="122" y="70" width="28" height="78" fill="hsl(34, 30%, 52%)"/>
          <rect x="120" y="68" width="32" height="4" fill="hsl(36, 36%, 68%)"/>
          <rect x="120" y="96" width="32" height="3.5" fill="hsl(36, 36%, 68%)"/>
          <polygon points="122,68 136,34 150,68" fill="hsl(210, 22%, 22%)"/>
          <path d="M123 67 L136 36 L149 67" fill="none" stroke="hsl(204, 48%, 95%)" stroke-width="1.4" opacity="0.75"/>
          <rect x="135" y="28" width="2" height="8" fill="hsl(42, 82%, 72%)"/>
          <circle cx="136" cy="83" r="10.5" fill="hsl(44, 96%, 82%)" stroke="hsl(32, 34%, 28%)" stroke-width="1.6"/>
          <line x1="136" y1="83" x2="136" y2="75.5" stroke="hsl(214, 34%, 18%)" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="136" y1="83" x2="141" y2="83" stroke="hsl(214, 34%, 18%)" stroke-width="1.4" stroke-linecap="round"/>
          <line x1="128" y1="102" x2="128" y2="144" stroke="hsl(32, 24%, 38%)" stroke-width="1.2"/>
          <line x1="136" y1="102" x2="136" y2="144" stroke="hsl(32, 24%, 38%)" stroke-width="1.2"/>
          <line x1="144" y1="102" x2="144" y2="144" stroke="hsl(32, 24%, 38%)" stroke-width="1.2"/>
        </g>
        <rect x="0" y="146" width="220" height="34" fill="hsl(212, 42%, 18%)"/>
        <path d="M40 164 H66 M124 162 H152 M128 168 H146" stroke="hsla(42, 86%, 76%, 0.44)" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="0" y="142" width="220" height="16" fill="hsl(192, 20%, 30%)"/>
        <path d="M16 158 A18 11 0 0 1 52 158 M64 158 A18 11 0 0 1 100 158 M112 158 A18 11 0 0 1 148 158 M160 158 A18 11 0 0 1 196 158" fill="hsl(212, 42%, 18%)"/>
        <rect x="0" y="140" width="220" height="3" fill="hsl(204, 44%, 94%)"/>
        <g data-anim-role="actor">
          <rect x="64" y="124" width="32" height="16" rx="2.5" fill="hsl(354, 76%, 44%)"/>
          <rect x="67" y="126.5" width="7" height="4.5" rx="0.8" fill="hsl(44, 96%, 80%)"/>
          <rect x="76.5" y="126.5" width="7" height="4.5" rx="0.8" fill="hsl(44, 96%, 80%)"/>
          <rect x="86" y="126.5" width="7" height="4.5" rx="0.8" fill="hsl(44, 96%, 80%)"/>
          <rect x="67" y="133" width="7" height="4.5" rx="0.8" fill="hsl(44, 96%, 76%)"/>
          <rect x="76.5" y="133" width="7" height="4.5" rx="0.8" fill="hsl(44, 96%, 76%)"/>
          <rect x="86" y="133" width="7" height="4.5" rx="0.8" fill="hsl(44, 96%, 76%)"/>
          <circle cx="72" cy="140.5" r="3" fill="hsl(214, 28%, 14%)"/>
          <circle cx="89" cy="140.5" r="3" fill="hsl(214, 28%, 14%)"/>
          <polygon points="96,136 112,132 112,140" fill="hsla(44, 98%, 80%, 0.34)"/>
        </g>
        <path d="M-10 170 Q62 158 124 166 Q180 174 230 160 L230 225 L-10 225 Z" fill="hsl(206, 42%, 96%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(206, 48%, 98%)"/>
      </svg>`
  },

  /* ===================== CLÁSICAS NAVIDEÑAS (8) ===================== */
  {
    id: "cabana",
    name: "Cabaña en la nieve",
    location: "Refugio invernal",
    category: "clasica",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="invGlow" cx="50%" cy="62%" r="45%">
            <stop offset="0%" stop-color="hsla(38, 92%, 68%, 0.34)"/>
            <stop offset="100%" stop-color="hsla(38, 92%, 68%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="164" cy="48" r="14" fill="hsl(44, 72%, 88%)" opacity="0.9"/>
        <circle cx="170" cy="44" r="12" fill="hsl(207, 48%, 16%)"/>
        <circle cx="48" cy="42" r="1.4" fill="#fff" opacity="0.75"/>
        <circle cx="82" cy="28" r="1.2" fill="#f3d68f" opacity="0.85"/>
        <circle cx="118" cy="36" r="1.5" fill="#fff" opacity="0.65"/>
        <circle cx="136" cy="56" r="1.1" fill="#f3d68f" opacity="0.7"/>
        <circle cx="62" cy="70" r="1.1" fill="#fff" opacity="0.55"/>
        <ellipse cx="110" cy="146" rx="70" ry="38" fill="url(#invGlow)"/>
        <path d="M-10 156 Q48 134 110 148 Q170 160 230 140 L230 225 L-10 225 Z" fill="hsl(202, 32%, 82%)"/>
        <path d="M-10 166 Q60 144 128 158 Q182 170 230 152 L230 225 L-10 225 Z" fill="hsl(202, 42%, 94%)"/>
        <g fill="hsl(198, 42%, 22%)">
          <polygon points="48,150 62,110 76,150"/>
          <polygon points="52,132 62,102 72,132"/>
          <polygon points="152,154 168,108 184,154"/>
          <polygon points="156,132 168,98 180,132"/>
        </g>
        <g fill="hsl(200, 38%, 90%)" opacity="0.9">
          <polygon points="62,102 56,115 68,115"/>
          <polygon points="168,98 161,113 175,113"/>
        </g>
        <rect x="86" y="130" width="48" height="30" rx="1.5" fill="hsl(24, 34%, 26%)"/>
        <rect x="122" y="114" width="7" height="14" fill="hsl(20, 26%, 24%)"/>
        <g data-anim-role="actor">
          <path d="M126 109 Q130 101 124 94 Q120 88 126 82" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="2.6" stroke-linecap="round"/>
        </g>
        <polygon points="79,132 110,108 141,132" fill="hsl(196, 38%, 95%)"/>
        <polygon points="82,132 110,111 138,132" fill="hsl(20, 30%, 22%)" opacity="0.24"/>
        <rect x="94" y="138" width="11" height="11" rx="1" fill="hsl(40, 96%, 68%)"/>
        <rect x="115" y="138" width="11" height="11" rx="1" fill="hsl(40, 96%, 68%)"/>
        <path d="M99.5 138v11M94 143.5h11M120.5 138v11M115 143.5h11" stroke="hsl(24, 36%, 28%)" stroke-width="1"/>
        <rect x="106" y="148" width="8" height="12" fill="hsl(22, 42%, 18%)"/>
        <polygon points="28,162 42,126 56,162" fill="hsl(196, 48%, 18%)"/>
        <polygon points="42,126 35,140 49,140" fill="hsl(200, 44%, 92%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(204, 38%, 97%)"/>
      </svg>`
  },
  {
    id: "arbol",
    name: "Árbol y regalos",
    location: "Nochebuena",
    category: "clasica",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="treeGlow" cx="50%" cy="48%" r="42%">
            <stop offset="0%" stop-color="hsla(40, 92%, 68%, 0.3)"/>
            <stop offset="100%" stop-color="hsla(40, 92%, 68%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="52" cy="40" r="1.4" fill="#f7dfa4" opacity="0.8"/>
        <circle cx="160" cy="42" r="1.6" fill="#fff" opacity="0.72"/>
        <circle cx="136" cy="28" r="1.1" fill="#f7dfa4" opacity="0.65"/>
        <circle cx="80" cy="60" r="1.2" fill="#fff" opacity="0.58"/>
        <circle cx="110" cy="112" r="68" fill="url(#treeGlow)"/>
        <path d="M-10 158 Q56 140 110 152 Q166 164 230 144 L230 225 L-10 225 Z" fill="hsl(32, 34%, 84%)"/>
        <path d="M-10 168 Q62 148 118 162 Q178 174 230 156 L230 225 L-10 225 Z" fill="hsl(38, 42%, 95%)"/>
        <rect x="103" y="150" width="14" height="18" fill="hsl(24, 38%, 24%)"/>
        <polygon points="62,154 110,104 158,154" fill="hsl(154, 46%, 18%)"/>
        <polygon points="72,130 110,84 148,130" fill="hsl(154, 46%, 22%)"/>
        <polygon points="82,106 110,64 138,106" fill="hsl(154, 44%, 27%)"/>
        <g data-anim-role="actor">
          <path d="M110 49l2.6 7.4 7.8.2-6.2 4.7 2.2 7.5-6.4-4.5-6.4 4.5 2.2-7.5-6.2-4.7 7.8-.2L110 49z" fill="hsl(42, 82%, 68%)"/>
          <path d="M88 102 Q110 112 132 102" fill="none" stroke="hsl(40, 68%, 72%)" stroke-width="1.3" opacity="0.8"/>
          <path d="M74 128 Q110 140 146 128" fill="none" stroke="hsl(40, 68%, 72%)" stroke-width="1.4" opacity="0.8"/>
          <circle cx="96" cy="96" r="2.8" fill="hsl(4, 68%, 50%)"/>
          <circle cx="122" cy="100" r="2.6" fill="hsl(42, 80%, 70%)"/>
          <circle cx="88" cy="122" r="3" fill="hsl(42, 80%, 70%)"/>
          <circle cx="112" cy="120" r="3.2" fill="hsl(4, 68%, 50%)"/>
          <circle cx="134" cy="126" r="2.7" fill="hsl(40, 66%, 80%)"/>
          <circle cx="82" cy="144" r="3.1" fill="hsl(4, 68%, 48%)"/>
          <circle cx="104" cy="145" r="2.8" fill="hsl(42, 80%, 70%)"/>
          <circle cx="128" cy="143" r="3.1" fill="hsl(4, 68%, 48%)"/>
        </g>
        <rect x="74" y="156" width="16" height="13" rx="1.5" fill="hsl(352, 62%, 38%)"/>
        <rect x="80.5" y="156" width="3" height="13" fill="hsl(42, 74%, 68%)"/>
        <rect x="128" y="158" width="18" height="11" rx="1.5" fill="hsl(40, 66%, 54%)"/>
        <rect x="135.5" y="158" width="3" height="11" fill="hsl(352, 62%, 38%)"/>
        <rect x="115" y="160" width="12" height="10" rx="1.5" fill="hsl(158, 42%, 28%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(38, 46%, 97%)"/>
      </svg>`
  },
  {
    id: "farol-bosque",
    name: "Farol del bosque",
    location: "Sendero nevado",
    category: "clasica",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="hsla(38, 96%, 72%, 0.72)"/>
            <stop offset="45%" stop-color="hsla(34, 88%, 62%, 0.22)"/>
            <stop offset="100%" stop-color="hsla(34, 88%, 62%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="62" cy="48" r="15" fill="hsl(40, 62%, 88%)" opacity="0.92"/>
        <circle cx="68" cy="44" r="13" fill="hsl(163, 46%, 15%)"/>
        <circle cx="128" cy="36" r="1.4" fill="#efd0a3" opacity="0.8"/>
        <circle cx="164" cy="54" r="1.2" fill="#fff" opacity="0.72"/>
        <circle cx="102" cy="62" r="1.1" fill="#fff" opacity="0.62"/>
        <path d="M-10 154 Q52 130 112 146 Q172 160 230 138 L230 225 L-10 225 Z" fill="hsl(158, 22%, 78%)"/>
        <g fill="hsl(162, 42%, 17%)">
          <polygon points="34,154 52,96 70,154"/>
          <polygon points="148,158 170,92 192,158"/>
        </g>
        <g fill="hsl(162, 36%, 24%)">
          <polygon points="56,158 76,104 96,158"/>
          <polygon points="122,160 144,100 166,160"/>
        </g>
        <g fill="hsl(156, 30%, 92%)" opacity="0.88">
          <polygon points="52,96 45,114 59,114"/>
          <polygon points="76,104 69,121 83,121"/>
          <polygon points="144,100 136,118 152,118"/>
          <polygon points="170,92 162,112 178,112"/>
        </g>
        <path d="M-10 166 Q60 148 126 160 Q180 170 230 152 L230 225 L-10 225 Z" fill="hsl(40, 34%, 94%)"/>
        <g data-anim-role="actor">
          <circle cx="110" cy="126" r="32" fill="url(#lanternGlow)"/>
        </g>
        <rect x="108.5" y="132" width="3" height="36" fill="hsl(162, 26%, 16%)"/>
        <rect x="103" y="121" width="14" height="12" rx="2" fill="hsl(162, 26%, 16%)"/>
        <rect x="105.5" y="123" width="9" height="8" rx="1" fill="hsl(38, 96%, 72%)"/>
        <polygon points="101,121 110,114 119,121" fill="hsl(162, 26%, 16%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(40, 36%, 96%)"/>
      </svg>`
  },
  {
    id: "aurora-aldea",
    name: "Aldea bajo la aurora",
    location: "Círculo polar",
    category: "clasica",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="auroraBand" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="hsla(176, 62%, 62%, 0)"/>
            <stop offset="35%" stop-color="hsla(176, 58%, 64%, 0.38)"/>
            <stop offset="68%" stop-color="hsla(46, 70%, 72%, 0.28)"/>
            <stop offset="100%" stop-color="hsla(186, 54%, 60%, 0)"/>
          </linearGradient>
        </defs>
        <g data-anim-role="actor">
          <path d="M-8 76 Q46 42 108 68 Q166 90 228 46 L228 84 Q166 118 108 94 Q46 68 -8 104 Z" fill="url(#auroraBand)"/>
        </g>
        <circle cx="48" cy="36" r="1.4" fill="#fff" opacity="0.85"/>
        <circle cx="92" cy="26" r="1.2" fill="#f3e6b2" opacity="0.8"/>
        <circle cx="152" cy="34" r="1.5" fill="#fff" opacity="0.78"/>
        <circle cx="176" cy="60" r="1.2" fill="#cdeee9" opacity="0.7"/>
        <polygon points="10,158 64,92 118,158" fill="hsl(210, 32%, 28%)"/>
        <polygon points="64,92 48,112 66,118 76,108" fill="hsl(206, 44%, 92%)" opacity="0.85"/>
        <polygon points="94,162 156,88 214,162" fill="hsl(212, 34%, 24%)"/>
        <polygon points="156,88 139,110 158,116 172,106" fill="hsl(206, 44%, 92%)" opacity="0.85"/>
        <path d="M-10 158 Q62 142 118 154 Q176 164 230 146 L230 225 L-10 225 Z" fill="hsl(208, 34%, 86%)"/>
        <path d="M-10 168 Q62 152 128 162 Q182 172 230 156 L230 225 L-10 225 Z" fill="hsl(210, 40%, 96%)"/>
        <g>
          <rect x="64" y="142" width="24" height="19" fill="hsl(214, 34%, 26%)"/>
          <polygon points="60,143 76,128 92,143" fill="hsl(208, 42%, 95%)"/>
          <rect x="72" y="148" width="7" height="7" fill="hsl(44, 94%, 72%)"/>
          <rect x="96" y="136" width="28" height="26" fill="hsl(214, 32%, 22%)"/>
          <polygon points="92,137 110,118 128,137" fill="hsl(208, 42%, 95%)"/>
          <rect x="101" y="143" width="6" height="7" fill="hsl(44, 94%, 72%)"/>
          <rect x="112" y="143" width="6" height="7" fill="hsl(44, 94%, 72%)"/>
          <rect x="132" y="144" width="22" height="18" fill="hsl(214, 34%, 26%)"/>
          <polygon points="128,145 143,131 158,145" fill="hsl(208, 42%, 95%)"/>
          <rect x="140" y="150" width="6" height="6" fill="hsl(44, 94%, 72%)"/>
        </g>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(210, 42%, 97%)"/>
      </svg>`
  },
  {
    id: "muneco",
    name: "Muñeco de nieve",
    location: "Jardín nevado",
    category: "clasica",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="snowmanGlow" cx="50%" cy="58%" r="44%">
            <stop offset="0%" stop-color="hsla(42, 90%, 72%, 0.34)"/>
            <stop offset="100%" stop-color="hsla(42, 90%, 72%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="52" cy="40" r="1.4" fill="#fff" opacity="0.8"/>
        <circle cx="152" cy="36" r="1.5" fill="#f6dfa0" opacity="0.82"/>
        <circle cx="172" cy="64" r="1.1" fill="#fff" opacity="0.65"/>
        <circle cx="78" cy="28" r="1.2" fill="#f6dfa0" opacity="0.72"/>
        <circle cx="112" cy="126" r="64" fill="url(#snowmanGlow)"/>
        <path d="M-10 156 Q58 136 122 150 Q176 160 230 142 L230 225 L-10 225 Z" fill="hsl(204, 28%, 82%)"/>
        <g fill="hsl(188, 34%, 22%)">
          <polygon points="36,154 52,112 68,154"/>
          <polygon points="154,156 170,108 186,156"/>
        </g>
        <g fill="hsl(200, 42%, 93%)" opacity="0.9">
          <polygon points="52,112 46,125 58,125"/>
          <polygon points="170,108 163,123 177,123"/>
        </g>
        <path d="M-10 166 Q66 148 132 162 Q186 172 230 154 L230 225 L-10 225 Z" fill="hsl(204, 38%, 95%)"/>
        <g data-anim-role="actor">
          <path d="M90 128 L66 112 M72 117 L68 106" stroke="hsl(24, 32%, 28%)" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M130 128 L154 114 M147 118 L154 126" stroke="hsl(24, 32%, 28%)" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="154" cy="127" r="11" fill="hsla(38, 96%, 72%, 0.42)"/>
          <rect x="150.5" y="124" width="7" height="7" rx="1" fill="hsl(40, 96%, 72%)" stroke="hsl(24, 30%, 24%)" stroke-width="0.9"/>
          <circle cx="110" cy="150" r="24" fill="hsl(204, 44%, 97%)" stroke="hsl(204, 24%, 82%)" stroke-width="1"/>
          <circle cx="110" cy="122" r="18" fill="hsl(204, 44%, 98%)" stroke="hsl(204, 24%, 84%)" stroke-width="1"/>
          <circle cx="110" cy="96" r="13.5" fill="hsl(204, 48%, 99%)" stroke="hsl(204, 24%, 86%)" stroke-width="1"/>
          <rect x="95" y="105" width="30" height="7.5" rx="3.5" fill="hsl(352, 68%, 42%)"/>
          <path d="M118 110 L124 128 L115 129 L112 111 Z" fill="hsl(352, 64%, 38%)"/>
          <line x1="115" y1="127" x2="124" y2="126" stroke="hsl(42, 74%, 72%)" stroke-width="1.4"/>
          <circle cx="110" cy="121" r="2.2" fill="hsl(206, 30%, 20%)"/>
          <circle cx="110" cy="130" r="2.2" fill="hsl(206, 30%, 20%)"/>
          <circle cx="110" cy="146" r="2.3" fill="hsl(206, 30%, 20%)"/>
          <circle cx="105.5" cy="93" r="1.7" fill="hsl(206, 34%, 18%)"/>
          <circle cx="114.5" cy="93" r="1.7" fill="hsl(206, 34%, 18%)"/>
          <polygon points="110,96 122,99 110,101" fill="hsl(22, 86%, 56%)"/>
          <rect x="94" y="81" width="32" height="4.5" rx="2" fill="hsl(208, 30%, 16%)"/>
          <rect x="99" y="65" width="22" height="17" rx="2" fill="hsl(208, 28%, 18%)"/>
          <rect x="99" y="76" width="22" height="4" fill="hsl(352, 66%, 40%)"/>
          <circle cx="104" cy="77.5" r="2.2" fill="hsl(152, 48%, 34%)"/>
          <circle cx="107.5" cy="78" r="1.7" fill="hsl(4, 72%, 52%)"/>
        </g>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(204, 44%, 98%)"/>
      </svg>`
  },
  {
    id: "trineo",
    name: "Trineo bajo la luna",
    location: "Cielo de Nochebuena",
    category: "clasica",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="sleighMoon" cx="50%" cy="42%" r="40%">
            <stop offset="0%" stop-color="hsla(44, 88%, 88%, 0.96)"/>
            <stop offset="48%" stop-color="hsla(44, 80%, 78%, 0.32)"/>
            <stop offset="100%" stop-color="hsla(44, 80%, 78%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="110" cy="82" r="68" fill="url(#sleighMoon)"/>
        <circle cx="110" cy="82" r="36" fill="hsl(44, 74%, 90%)"/>
        <circle cx="42" cy="48" r="1.4" fill="#fff" opacity="0.85"/>
        <circle cx="64" cy="30" r="1.2" fill="#f7dfa4" opacity="0.8"/>
        <circle cx="164" cy="38" r="1.5" fill="#fff" opacity="0.78"/>
        <circle cx="178" cy="72" r="1.2" fill="#f7dfa4" opacity="0.7"/>
        <circle cx="48" cy="88" r="1.1" fill="#fff" opacity="0.6"/>
        <g data-anim-role="actor" fill="hsl(212, 34%, 15%)" stroke="hsl(212, 34%, 15%)" stroke-linecap="round">
          <path d="M58 84 Q78 88 98 81" fill="none" stroke-width="1.2" stroke-dasharray="2 2"/>
          <path d="M62 82 L82 82 L86 73 L79 73 L78 78 L66 78 L62 72 Z"/>
          <path d="M59 86 Q74 90 88 85" fill="none" stroke-width="1.9"/>
          <path d="M65 82 L65 86 M80 82 L80 86" fill="none" stroke-width="1.5"/>
          <circle cx="72" cy="73" r="3.4"/>
          <rect x="61" y="72" width="6" height="5" rx="1"/>
          <path d="M98 76 Q106 72 114 75" stroke-width="4.2" fill="none"/>
          <path d="M113 73 L117 65 L122 65" stroke-width="2.2" fill="none"/>
          <path d="M117 65 L116 58 M119 64 L123 59" stroke-width="1.2" fill="none"/>
          <path d="M100 77 L97 84 M104 77 L104 85 M111 76 L114 83 M114 75 L118 81" stroke-width="1.4" fill="none"/>
          <path d="M128 70 Q136 66 144 69" stroke-width="4.2" fill="none"/>
          <path d="M143 67 L147 59 L152 59" stroke-width="2.2" fill="none"/>
          <path d="M147 59 L146 52 M149 58 L153 53" stroke-width="1.2" fill="none"/>
          <path d="M130 71 L127 78 M134 71 L134 79 M141 70 L144 77 M144 69 L148 75" stroke-width="1.4" fill="none"/>
          <line x1="86" y1="75" x2="112" y2="73" stroke-width="0.9"/>
          <line x1="115" y1="72" x2="142" y2="66" stroke-width="0.9"/>
        </g>
        <path d="M-10 156 Q56 128 114 148 Q172 166 230 140 L230 225 L-10 225 Z" fill="hsl(212, 34%, 18%)"/>
        <g fill="hsl(212, 38%, 13%)">
          <polygon points="34,158 48,118 62,158"/>
          <polygon points="56,162 72,110 88,162"/>
          <polygon points="132,164 148,116 164,164"/>
          <polygon points="158,158 176,104 194,158"/>
          <polygon points="94,166 108,128 122,166"/>
        </g>
        <path d="M-10 168 Q62 150 128 164 Q182 174 230 156 L230 225 L-10 225 Z" fill="hsl(206, 40%, 95%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(206, 46%, 98%)"/>
      </svg>`
  },
  {
    id: "tren",
    name: "Expreso navideño",
    location: "Ruta alpina",
    category: "clasica",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="trainGlow" cx="62%" cy="54%" r="36%">
            <stop offset="0%" stop-color="hsla(38, 96%, 72%, 0.45)"/>
            <stop offset="100%" stop-color="hsla(38, 96%, 72%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="52" cy="36" r="1.4" fill="#fff" opacity="0.82"/>
        <circle cx="96" cy="28" r="1.2" fill="#f7dfa4" opacity="0.85"/>
        <circle cx="152" cy="34" r="1.5" fill="#fff" opacity="0.72"/>
        <circle cx="174" cy="56" r="1.1" fill="#f7dfa4" opacity="0.68"/>
        <circle cx="144" cy="116" r="52" fill="url(#trainGlow)"/>
        <path d="M-10 148 Q50 122 110 142 Q170 160 230 126 L230 225 L-10 225 Z" fill="hsl(208, 30%, 84%)"/>
        <polygon points="34,132 48,96 62,132" fill="hsl(168, 38%, 22%)"/>
        <polygon points="48,96 42,109 54,109" fill="hsl(204, 40%, 92%)"/>
        <rect x="0" y="128" width="220" height="46" fill="hsl(214, 20%, 30%)"/>
        <path d="M18 174 V152 A16 16 0 0 1 50 152 V174 Z" fill="hsl(206, 36%, 90%)"/>
        <path d="M68 174 V152 A16 16 0 0 1 100 152 V174 Z" fill="hsl(206, 36%, 90%)"/>
        <path d="M118 174 V152 A16 16 0 0 1 150 152 V174 Z" fill="hsl(206, 36%, 90%)"/>
        <path d="M168 174 V152 A16 16 0 0 1 200 152 V174 Z" fill="hsl(206, 36%, 90%)"/>
        <rect x="0" y="125" width="220" height="5" fill="hsl(206, 42%, 94%)"/>
        <g data-anim-role="actor">
          <circle cx="145" cy="84" r="4" fill="rgba(255,255,255,0.34)"/>
          <circle cx="138" cy="77" r="5.5" fill="rgba(255,255,255,0.22)"/>
          <rect x="48" y="102" width="52" height="21" rx="2" fill="hsl(352, 62%, 34%)"/>
          <rect x="45" y="99" width="58" height="4" rx="2" fill="hsl(42, 66%, 62%)"/>
          <rect x="54" y="107" width="9" height="8" rx="1" fill="hsl(42, 96%, 72%)"/>
          <rect x="69" y="107" width="9" height="8" rx="1" fill="hsl(42, 96%, 72%)"/>
          <rect x="84" y="107" width="9" height="8" rx="1" fill="hsl(42, 96%, 72%)"/>
          <circle cx="59" cy="123" r="4" fill="hsl(214, 28%, 16%)"/>
          <circle cx="89" cy="123" r="4" fill="hsl(214, 28%, 16%)"/>
          <rect x="100" y="116" width="8" height="2.5" fill="hsl(214, 28%, 18%)"/>
          <rect x="106" y="95" width="24" height="27" rx="1.5" fill="hsl(352, 62%, 32%)"/>
          <rect x="103" y="92" width="30" height="4" rx="1.5" fill="hsl(42, 68%, 62%)"/>
          <rect x="112" y="100" width="12" height="9" rx="1" fill="hsl(42, 96%, 72%)"/>
          <rect x="130" y="104" width="28" height="18" rx="2" fill="hsl(212, 26%, 20%)"/>
          <rect x="144" y="91" width="7" height="14" fill="hsl(212, 26%, 18%)"/>
          <rect x="142" y="89" width="11" height="3.5" rx="1" fill="hsl(42, 68%, 62%)"/>
          <polygon points="158,122 169,122 160,113" fill="hsl(352, 62%, 34%)"/>
          <polygon points="158,108 186,98 186,120" fill="hsla(44, 96%, 78%, 0.28)"/>
          <circle cx="158" cy="108" r="2.6" fill="hsl(44, 98%, 82%)"/>
          <circle cx="115" cy="122" r="5" fill="hsl(212, 28%, 14%)" stroke="hsl(42, 58%, 62%)" stroke-width="1"/>
          <circle cx="131" cy="122" r="5" fill="hsl(212, 28%, 14%)" stroke="hsl(42, 58%, 62%)" stroke-width="1"/>
          <circle cx="148" cy="123" r="4" fill="hsl(212, 28%, 14%)" stroke="hsl(42, 58%, 62%)" stroke-width="1"/>
        </g>
        <path d="M-10 172 Q60 156 128 166 Q184 174 230 160 L230 225 L-10 225 Z" fill="hsl(206, 42%, 96%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(206, 46%, 98%)"/>
      </svg>`
  },
  {
    id: "faro",
    name: "Faro de invierno",
    location: "Costa invernal",
    category: "clasica",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="lighthouseBeam" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stop-color="hsla(44, 96%, 80%, 0.62)"/>
            <stop offset="100%" stop-color="hsla(44, 96%, 80%, 0)"/>
          </linearGradient>
        </defs>
        <circle cx="48" cy="40" r="1.4" fill="#fff" opacity="0.8"/>
        <circle cx="138" cy="30" r="1.3" fill="#f7dfa4" opacity="0.82"/>
        <circle cx="168" cy="52" r="1.5" fill="#fff" opacity="0.72"/>
        <circle cx="78" cy="56" r="1.1" fill="#fff" opacity="0.6"/>
        <g data-anim-role="actor">
          <polygon points="94,88 214,62 214,108" fill="url(#lighthouseBeam)"/>
          <polygon points="94,88 6,72 6,108" fill="url(#lighthouseBeam)" opacity="0.45"/>
        </g>
        <rect x="0" y="148" width="220" height="44" fill="hsl(206, 42%, 24%)"/>
        <path d="M108 158 H172 M116 165 H188 M132 172 H164" stroke="hsla(44, 82%, 82%, 0.36)" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M-10 156 Q44 134 94 140 Q124 144 134 176 L-10 184 Z" fill="hsl(210, 26%, 30%)"/>
        <path d="M-10 156 Q46 130 96 138 Q118 142 126 156 Q80 148 36 162 Z" fill="hsl(204, 44%, 95%)"/>
        <rect x="46" y="128" width="24" height="16" fill="hsl(208, 22%, 86%)"/>
        <polygon points="43,129 58,118 73,129" fill="hsl(352, 58%, 36%)"/>
        <rect x="54" y="133" width="7" height="6" fill="hsl(42, 96%, 72%)"/>
        <polygon points="79,144 85,92 103,92 109,144" fill="hsl(38, 42%, 95%)"/>
        <polygon points="82,126 106,126 107.5,137 80.5,137" fill="hsl(352, 66%, 40%)"/>
        <polygon points="84,104 104,104 105.5,115 82.5,115" fill="hsl(352, 66%, 40%)"/>
        <rect x="82" y="90" width="24" height="3.5" fill="hsl(214, 30%, 20%)"/>
        <rect x="86" y="79" width="16" height="11" fill="hsl(44, 98%, 78%)"/>
        <polygon points="84,79 94,68 104,79" fill="hsl(352, 64%, 36%)"/>
        <circle cx="94" cy="67" r="2" fill="hsl(42, 74%, 68%)"/>
        <rect x="91" y="130" width="6" height="14" rx="2" fill="hsl(214, 28%, 18%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(206, 42%, 97%)"/>
      </svg>`
  },

  /* ===================== AREQUIPA, PERÚ (4) ===================== */
  {
    id: "arequipa-misti",
    name: "Plaza de Armas y el Misti",
    location: "Arequipa, Perú",
    category: "peru",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="aqpMistiGlow" cx="50%" cy="62%" r="48%">
            <stop offset="0%" stop-color="hsla(38, 92%, 74%, 0.42)"/>
            <stop offset="100%" stop-color="hsla(38, 92%, 74%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="48" cy="36" r="1.4" fill="#fff" opacity="0.82"/>
        <circle cx="94" cy="24" r="1.3" fill="#f7dfa4" opacity="0.84"/>
        <circle cx="144" cy="30" r="1.5" fill="#fff" opacity="0.78"/>
        <circle cx="174" cy="48" r="1.2" fill="#f7dfa4" opacity="0.72"/>
        <circle cx="110" cy="126" r="72" fill="url(#aqpMistiGlow)"/>
        <!-- Volcán Misti -->
        <polygon points="18,142 96,62 124,62 204,142" fill="hsl(218, 28%, 26%)"/>
        <polygon points="96,62 124,62 146,96 128,89 118,98 106,88 94,96 82,88 74,95" fill="hsl(206, 46%, 95%)" opacity="0.92"/>
        <polygon points="110,62 124,62 204,142 134,142" fill="hsl(220, 32%, 18%)" opacity="0.45"/>
        <!-- Catedral de Arequipa (sillar blanco) -->
        <rect x="26" y="122" width="168" height="36" fill="hsl(36, 30%, 88%)"/>
        <rect x="24" y="118" width="172" height="5" fill="hsl(36, 26%, 94%)"/>
        <!-- Portales inferiores -->
        <g fill="hsl(38, 92%, 70%)" opacity="0.85">
          <path d="M36 158 V142 A6 6 0 0 1 48 142 V158 Z"/>
          <path d="M56 158 V142 A6 6 0 0 1 68 142 V158 Z"/>
          <path d="M76 158 V142 A6 6 0 0 1 88 142 V158 Z"/>
          <path d="M132 158 V142 A6 6 0 0 1 144 142 V158 Z"/>
          <path d="M152 158 V142 A6 6 0 0 1 164 142 V158 Z"/>
          <path d="M172 158 V142 A6 6 0 0 1 184 142 V158 Z"/>
        </g>
        <!-- Torres gemelas neorrenacentistas -->
        <rect x="52" y="92" width="22" height="66" fill="hsl(36, 28%, 90%)"/>
        <rect x="50" y="90" width="26" height="4" fill="hsl(36, 24%, 95%)"/>
        <polygon points="54,90 63,56 72,90" fill="hsl(36, 24%, 82%)"/>
        <path d="M63 50 V58 M60 53 H66" stroke="hsl(42, 82%, 74%)" stroke-width="1.4"/>
        <rect x="59" y="102" width="8" height="12" rx="4" fill="hsl(40, 96%, 72%)"/>
        <rect x="146" y="92" width="22" height="66" fill="hsl(36, 28%, 90%)"/>
        <rect x="144" y="90" width="26" height="4" fill="hsl(36, 24%, 95%)"/>
        <polygon points="148,90 157,56 166,90" fill="hsl(36, 24%, 82%)"/>
        <path d="M157 50 V58 M154 53 H160" stroke="hsl(42, 82%, 74%)" stroke-width="1.4"/>
        <rect x="153" y="102" width="8" height="12" rx="4" fill="hsl(40, 96%, 72%)"/>
        <!-- Arco central -->
        <path d="M98 158 V136 A12 12 0 0 1 122 136 V158 Z" fill="hsl(38, 96%, 74%)"/>
        <path d="M88 122 Q110 102 132 122 Z" fill="hsl(36, 28%, 84%)"/>
        <circle cx="110" cy="112" r="4.5" fill="hsl(42, 96%, 78%)"/>
        <g data-anim-role="actor">
          <path d="M30 124 Q60 134 90 124 M130 124 Q160 134 190 124" fill="none" stroke="hsl(42, 94%, 76%)" stroke-width="1.4" stroke-dasharray="2 3"/>
          <polygon points="99,165 110,136 121,165" fill="hsl(154, 48%, 22%)"/>
          <polygon points="103,152 110,130 117,152" fill="hsl(154, 46%, 28%)"/>
          <circle cx="110" cy="128" r="2.8" fill="hsl(44, 96%, 78%)"/>
          <circle cx="106" cy="147" r="1.6" fill="hsl(4, 74%, 56%)"/>
          <circle cx="114" cy="152" r="1.6" fill="hsl(44, 92%, 74%)"/>
          <circle cx="107" cy="159" r="1.6" fill="hsl(44, 92%, 74%)"/>
        </g>
        <path d="M-10 164 Q60 154 110 162 Q166 170 230 156 L230 225 L-10 225 Z" fill="hsl(36, 34%, 94%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(36, 40%, 98%)"/>
      </svg>`
  },
  {
    id: "arequipa-yanahuara",
    name: "Mirador de Yanahuara",
    location: "Arequipa, Perú",
    category: "peru",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="aqpYanaGlow" cx="50%" cy="56%" r="46%">
            <stop offset="0%" stop-color="hsla(38, 92%, 74%, 0.44)"/>
            <stop offset="100%" stop-color="hsla(38, 92%, 74%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="46" cy="38" r="1.4" fill="#fff" opacity="0.82"/>
        <circle cx="106" cy="24" r="1.4" fill="#f7dfa4" opacity="0.86"/>
        <circle cx="154" cy="34" r="1.5" fill="#fff" opacity="0.78"/>
        <circle cx="176" cy="58" r="1.2" fill="#f7dfa4" opacity="0.72"/>
        <circle cx="110" cy="122" r="70" fill="url(#aqpYanaGlow)"/>
        <!-- Volcán Misti visto desde el arco central -->
        <polygon points="48,144 100,66 122,66 176,144" fill="hsl(216, 30%, 26%)"/>
        <polygon points="100,66 122,66 138,94 124,87 114,96 105,87 95,94 86,88" fill="hsl(206, 48%, 96%)" opacity="0.94"/>
        <!-- Silueta de la ciudad al pie del Misti -->
        <path d="M18 144 H202 V158 H18 Z" fill="hsl(218, 28%, 18%)"/>
        <g fill="hsl(40, 92%, 74%)" opacity="0.72">
          <circle cx="66" cy="149" r="1.3"/><circle cx="78" cy="147" r="1.1"/><circle cx="94" cy="150" r="1.4"/>
          <circle cx="114" cy="148" r="1.3"/><circle cx="128" cy="150" r="1.2"/><circle cx="144" cy="147" r="1.3"/>
        </g>
        <!-- Portal triple de sillar tallado -->
        <path d="M8,78 H212 V164 H190 V120 A20,24 0 0 0 150,120 V164 H134 V116 A24,30 0 0 0 86,116 V164 H70 V120 A20,24 0 0 0 30,120 V164 H8 Z" fill="hsl(36, 28%, 88%)" stroke="hsl(32, 20%, 72%)" stroke-width="1"/>
        <!-- Cornisa superior con nieve -->
        <rect x="6" y="72" width="208" height="8" rx="1.5" fill="hsl(36, 24%, 93%)"/>
        <path d="M8 72 H212" stroke="hsl(206, 48%, 97%)" stroke-width="2.4"/>
        <!-- Líneas de sillar -->
        <path d="M8 88 H212 M18 102 H32 M188 102 H202 M72 102 H88 M132 102 H148" stroke="hsl(32, 18%, 74%)" stroke-width="0.9" opacity="0.7"/>
        <!-- Faroles coloniales colgantes dentro de los arcos -->
        <g data-anim-role="actor">
          <line x1="50" y1="96" x2="50" y2="114" stroke="hsl(212, 22%, 20%)" stroke-width="1.5"/>
          <circle cx="50" cy="119" r="8" fill="hsla(40, 98%, 74%, 0.42)"/>
          <rect x="46.5" y="114" width="7" height="9" rx="1.5" fill="hsl(42, 98%, 80%)" stroke="hsl(212, 22%, 20%)" stroke-width="1.1"/>
          <line x1="110" y1="86" x2="110" y2="108" stroke="hsl(212, 22%, 20%)" stroke-width="1.6"/>
          <circle cx="110" cy="114" r="10" fill="hsla(40, 98%, 74%, 0.48)"/>
          <rect x="106" y="108" width="8" height="10.5" rx="1.6" fill="hsl(44, 98%, 82%)" stroke="hsl(212, 22%, 20%)" stroke-width="1.1"/>
          <line x1="170" y1="96" x2="170" y2="114" stroke="hsl(212, 22%, 20%)" stroke-width="1.5"/>
          <circle cx="170" cy="119" r="8" fill="hsla(40, 98%, 74%, 0.42)"/>
          <rect x="166.5" y="114" width="7" height="9" rx="1.5" fill="hsl(42, 98%, 80%)" stroke="hsl(212, 22%, 20%)" stroke-width="1.1"/>
        </g>
        <path d="M-10 166 Q60 156 110 164 Q166 172 230 158 L230 225 L-10 225 Z" fill="hsl(36, 34%, 94%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(36, 40%, 98%)"/>
      </svg>`
  },
  {
    id: "arequipa-catalina",
    name: "Monasterio de Santa Catalina",
    location: "Arequipa, Perú",
    category: "peru",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="aqpCatGlow" cx="50%" cy="56%" r="46%">
            <stop offset="0%" stop-color="hsla(36, 94%, 72%, 0.48)"/>
            <stop offset="100%" stop-color="hsla(36, 94%, 72%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="88" cy="28" r="1.4" fill="#fff" opacity="0.82"/>
        <circle cx="116" cy="40" r="1.3" fill="#f7dfa4" opacity="0.84"/>
        <circle cx="136" cy="26" r="1.5" fill="#fff" opacity="0.78"/>
        <circle cx="110" cy="126" r="68" fill="url(#aqpCatGlow)"/>
        <!-- Callejón empedrado y arco de fondo -->
        <polygon points="62,166 96,120 124,120 158,166" fill="hsl(30, 18%, 48%)"/>
        <rect x="84" y="96" width="52" height="44" fill="hsl(36, 26%, 88%)"/>
        <path d="M98 140 V120 A12 12 0 0 1 122 120 V140 Z" fill="hsl(214, 34%, 20%)"/>
        <!-- Muro colonial izquierdo rojo terracota -->
        <polygon points="0,48 92,98 92,150 0,174" fill="hsl(10, 56%, 38%)"/>
        <polygon points="0,44 94,95 92,100 0,52" fill="hsl(36, 30%, 92%)"/>
        <rect x="26" y="106" width="16" height="24" rx="2" fill="hsl(40, 96%, 72%)" stroke="hsl(36, 24%, 88%)" stroke-width="1.4"/>
        <rect x="58" y="114" width="12" height="18" rx="1.5" fill="hsl(40, 96%, 72%)" stroke="hsl(36, 24%, 88%)" stroke-width="1.2"/>
        <!-- Muro colonial derecho azul cobalto -->
        <polygon points="220,48 128,98 128,150 220,174" fill="hsl(216, 62%, 34%)"/>
        <polygon points="220,44 126,95 128,100 220,52" fill="hsl(36, 30%, 92%)"/>
        <rect x="176" y="106" width="16" height="24" rx="2" fill="hsl(40, 96%, 72%)" stroke="hsl(36, 24%, 88%)" stroke-width="1.4"/>
        <rect x="150" y="114" width="12" height="18" rx="1.5" fill="hsl(40, 96%, 72%)" stroke="hsl(36, 24%, 88%)" stroke-width="1.2"/>
        <!-- Macetas con geranios rojos -->
        <circle cx="52" cy="148" r="7" fill="hsl(152, 42%, 22%)"/>
        <circle cx="50" cy="144" r="2.6" fill="hsl(352, 74%, 52%)"/>
        <circle cx="55" cy="146" r="2.2" fill="hsl(352, 72%, 56%)"/>
        <circle cx="168" cy="148" r="7" fill="hsl(152, 42%, 22%)"/>
        <circle cx="166" cy="144" r="2.5" fill="hsl(352, 74%, 52%)"/>
        <circle cx="171" cy="146" r="2.2" fill="hsl(352, 72%, 56%)"/>
        <!-- Guirnaldas y faroles navideños -->
        <g data-anim-role="actor">
          <path d="M22 66 Q110 108 198 66" fill="none" stroke="hsl(42, 90%, 72%)" stroke-width="1.4"/>
          <path d="M48 82 Q110 116 172 82" fill="none" stroke="hsl(42, 90%, 72%)" stroke-width="1.2"/>
          <circle cx="56" cy="84" r="3" fill="hsl(44, 98%, 82%)"/>
          <circle cx="84" cy="94" r="2.8" fill="hsl(40, 96%, 76%)"/>
          <circle cx="110" cy="99" r="3.4" fill="hsl(44, 98%, 86%)"/>
          <circle cx="136" cy="94" r="2.8" fill="hsl(40, 96%, 76%)"/>
          <circle cx="164" cy="84" r="3" fill="hsl(44, 98%, 82%)"/>
          <circle cx="72" cy="92" r="9" fill="hsla(40, 98%, 74%, 0.28)"/>
          <circle cx="148" cy="92" r="9" fill="hsla(40, 98%, 74%, 0.28)"/>
        </g>
        <path d="M-10 166 Q60 156 110 164 Q166 172 230 158 L230 225 L-10 225 Z" fill="hsl(36, 36%, 94%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(36, 42%, 98%)"/>
      </svg>`
  },
  {
    id: "arequipa-colca",
    name: "Cañón del Colca",
    location: "Arequipa, Perú",
    category: "peru",
    sceneSvg: `
      <svg viewBox="0 0 220 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="aqpColcaGlow" cx="50%" cy="38%" r="44%">
            <stop offset="0%" stop-color="hsla(42, 86%, 82%, 0.52)"/>
            <stop offset="100%" stop-color="hsla(42, 86%, 82%, 0)"/>
          </radialGradient>
        </defs>
        <circle cx="110" cy="70" r="64" fill="url(#aqpColcaGlow)"/>
        <circle cx="162" cy="48" r="14" fill="hsl(44, 78%, 90%)" opacity="0.92"/>
        <circle cx="168" cy="44" r="12" fill="hsl(212, 46%, 16%)"/>
        <circle cx="48" cy="38" r="1.4" fill="#fff" opacity="0.82"/>
        <circle cx="88" cy="28" r="1.3" fill="#f7dfa4" opacity="0.84"/>
        <circle cx="132" cy="34" r="1.2" fill="#fff" opacity="0.72"/>
        <!-- Cumbres andinas lejanas -->
        <polygon points="-8,136 44,86 92,126 146,82 228,138 228,180 -8,180" fill="hsl(216, 28%, 24%)"/>
        <polygon points="44,86 30,104 46,101 58,107" fill="hsl(206, 44%, 92%)" opacity="0.78"/>
        <polygon points="146,82 128,102 146,98 164,104" fill="hsl(206, 44%, 92%)" opacity="0.78"/>
        <!-- Laderas en terrazas del Cañón del Colca -->
        <path d="M-8 104 L98 148 L98 182 L-8 182 Z" fill="hsl(22, 28%, 28%)"/>
        <path d="M228 102 L122 148 L122 182 L228 182 Z" fill="hsl(24, 24%, 24%)"/>
        <path d="M0 120 L80 150 M0 136 L74 162 M220 118 L140 150 M220 134 L146 162" stroke="hsl(36, 30%, 72%)" stroke-width="2" opacity="0.65"/>
        <path d="M0 114 L76 144 M220 112 L144 144" stroke="hsl(204, 46%, 94%)" stroke-width="2.2" opacity="0.82"/>
        <!-- Río Colca reflejando la luna -->
        <path d="M98 146 Q114 156 104 168 L122 168 Q128 156 118 146 Z" fill="hsl(202, 54%, 64%)" opacity="0.75"/>
        <!-- Cóndor andino planeando -->
        <g data-anim-role="actor">
          <path d="M76 62 L66 56 M79 65 L68 62 M83 68 L74 68 M144 62 L154 56 M141 65 L152 62 M137 68 L146 68" stroke="hsl(214, 24%, 14%)" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M76 63 Q96 58 108 66 Q110 72 106 76 Q92 67 78 68 Z" fill="hsl(214, 26%, 14%)"/>
          <path d="M144 63 Q124 58 112 66 Q110 72 114 76 Q128 67 142 68 Z" fill="hsl(214, 26%, 14%)"/>
          <path d="M84 63 Q96 60 105 64" fill="none" stroke="hsl(206, 38%, 92%)" stroke-width="1.6"/>
          <path d="M136 63 Q124 60 115 64" fill="none" stroke="hsl(206, 38%, 92%)" stroke-width="1.6"/>
          <ellipse cx="110" cy="68" rx="6.5" ry="4" fill="hsl(214, 26%, 12%)"/>
          <ellipse cx="110" cy="65" rx="4.2" ry="2.2" fill="hsl(206, 44%, 95%)"/>
          <circle cx="110" cy="62" r="2" fill="hsl(350, 28%, 54%)"/>
        </g>
        <path d="M-10 168 Q62 156 110 166 Q166 174 230 158 L230 225 L-10 225 Z" fill="hsl(206, 40%, 95%)"/>
        <ellipse cx="110" cy="186" rx="92" ry="26" fill="hsl(206, 46%, 98%)"/>
      </svg>`
  }
];

export const GLOBE_BASES = [
  { id: "nogal", name: "Madera nogal" },
  { id: "laton", name: "Latón antiguo" },
  { id: "porcelana", name: "Porcelana invernal" },
  { id: "pizarra", name: "Pizarra nocturna" }
];

export const SNOW_STYLES = [
  { id: "clasica", name: "Nieve y chispas de oro", count: 165, gravity: 28, maxVy: 86 },
  { id: "estrellas", name: "Copos estrella", count: 145, gravity: 24, maxVy: 78 },
  { id: "esponjosa", name: "Copos suaves", count: 125, gravity: 18, maxVy: 58 },
  { id: "aurora", name: "Polvo de aurora", count: 185, gravity: 22, maxVy: 72 }
];

export const GLOBE_PLATES = [
  (y) => `Navidad ${y}`,
  (y) => `Noche de Paz · ${y}`,
  () => "Felices Fiestas",
  (y) => `Magia · ${y}`,
  (y) => `Invierno · ${y}`
];

export const RELATION_LABELS = {
  trabajo: "Trabajo / equipo",
  amistad: "Amistad",
  familia: "Familia",
  pareja: "Pareja",
  general: "General / cálido"
};

export const MESSAGES = {
  familia: [
    "Que esta Navidad nos abrace con calma, mesa llena y esas risas que se quedan guardadas todo el año. Gracias por ser raíz, refugio y hogar en cada temporada.",
    "En medio de la prisa del año, nada se compara con saber que caminamos juntos. Te deseo una Nochebuena luminosa, salud firme y muchos motivos nuevos para brindar.",
    "Ojalá el próximo año nos regale más sobremesas largas, abrazos sin prisa y paz en casa. Todo lo bueno que construimos empieza con el cariño de la familia.",
    "Que la luz de estas fechas ilumine cada rincón de tu vida, multiplique la serenidad y nos siga reuniendo alrededor de lo que de verdad importa.",
    "Gracias por estar siempre, en los días claros y en los días retadores. Que esta Navidad te devuelva multiplicado todo el amor que repartes sin pedir nada.",
    "Deseo que cierres este año con el corazón tranquilo y el orgullo de todo lo vivido. ¡Feliz Navidad y que nunca nos falte una razón para volver a encontrarnos!"
  ],
  amistad: [
    "Por las conversaciones eternas, las risas espontáneas y el apoyo sin ruido: gracias por coincidir en esta vida. ¡Que tengas una Navidad cálida y un gran año por delante!",
    "Que estas fiestas te encuentren rodeado de gente bonita, comida rica y el descanso que mereces. Me alegra un montón contar con tu amistad un año más.",
    "No importa cuántas vueltas dé el calendario: saber que estás ahí siempre suma luz. Te deseo una Navidad serena, planes emocionantes y sueños que por fin se cumplan.",
    "Brindo por los recuerdos que ya coleccionamos y por todas las historias que todavía nos faltan. ¡Feliz Navidad y que el próximo capítulo te sorprenda para bien!",
    "Ojalá tu diciembre cierre suave, sin prisas y lleno de pequeños momentos que te hagan sonreír de verdad. Un abrazo enorme en esta Navidad.",
    "Las mejores amistades no necesitan grandes discursos, solo estar en los momentos justos. Gracias por tu presencia y tus ganas; ¡muy feliz Navidad!"
  ],
  pareja: [
    "Mi parte favorita de la Navidad sigue siendo compartirla contigo. Gracias por tu risa, tu paciencia y por convertir los días sencillos en lugares donde quiero quedarme.",
    "Entre luces, brindis y deseos de fin de año, mi único plan favorito eres tú. Que esta Navidad sea cálida, tranquila y el comienzo de otro año lleno de complicidad.",
    "Gracias por acompañarme en cada paso y por hacer equipo conmigo incluso en los días grises. Te deseo una Navidad mágica — y prometo celebrarla contigo como se merece.",
    "Ojalá nunca perdamos la costumbre de mirar atrás con cariño y soñar hacia adelante de la mano. ¡Feliz Navidad, gracias por ser mi hogar favorito!",
    "Que el brillo de estas noches te recuerde cuánto te quiero y lo afortunado que me siento de compartir el camino contigo. Por muchas Navidades más juntos.",
    "Todo el ruido del año se calma cuando estás cerca. Que esta Navidad te llene de paz, ternura y esa alegría bonita que solo tú sabes despertar."
  ],
  trabajo: [
    "Este año puso a prueba al equipo con un proyecto exigente, y tu aporte marcó una diferencia real en cada etapa. Te deseo unas fiestas tranquilas, mucha salud y nuevos retos que nos permitan seguir creciendo juntos.",
    "Cerrar un proyecto tan intenso solo es posible cuando se trabaja con personas comprometidas y confiables. Que esta Navidad te regale un descanso merecido, salud y un gran comienzo para los desafíos del próximo año.",
    "Gracias por tu criterio, constancia y disposición durante los momentos más demandantes de este proyecto. Te deseo una Navidad serena junto a los tuyos, buena salud y un año lleno de crecimiento compartido.",
    "Más allá de los entregables y los plazos ajustados, lo más valioso de este año ha sido construir resultados sólidos en equipo. Que estas fiestas traigan descanso, salud y nuevos retos a la altura de tu talento.",
    "Ha sido un año de mucho esfuerzo y aprendizaje frente a un proyecto complejo, y contar con tu trabajo hizo todo más llevadero. Te envío mis mejores deseos de salud, calma y nuevos logros juntos en el año que inicia.",
    "Tu rigor y compromiso fueron claves para sacar adelante cada hito de este proyecto tan exigente. Te deseo una feliz Navidad, tiempo de calidad con tu familia, salud firme y muchos éxitos en los retos que vienen.",
    "En los meses de mayor presión se nota verdaderamente el valor de un buen equipo, y tu dedicación estuvo siempre a la altura. Que cierres el año con salud, descanso y energía renovada para seguir creciendo juntos.",
    "Gracias por sumar claridad, responsabilidad y buena actitud incluso en las jornadas más intensas del año. Te deseo unas excelentes fiestas, salud para ti y los tuyos, y un año nuevo con proyectos igual de estimulantes.",
    "Terminamos un ciclo exigente con la satisfacción de haber respondido juntos ante cada desafío. Que esta Navidad te brinde pausa, bienestar y salud, y que el próximo año nos traiga nuevos retos para seguir avanzando.",
    "Compartir un proyecto tan retador contigo dejó aprendizajes valiosos y resultados de los que podemos sentirnos orgullosos. Te deseo unas fiestas serenas, mucha salud y un año venidero de continuo crecimiento profesional.",
    "Aprecio sinceramente tu entrega y la calidad con la que asumiste cada parte de este proyecto. Que estas fechas te permitan desconectar con tranquilidad, cuidar tu salud y recargar fuerzas para los próximos desafíos.",
    "Sacar adelante un año tan intenso requirió coordinación, paciencia y esfuerzo constante, y tu participación fue fundamental. Te deseo una muy feliz Navidad, salud y la oportunidad de seguir construyendo juntos en el nuevo año.",
    "Gracias por tu profesionalismo y por mantener el foco incluso cuando el ritmo del proyecto exigía el máximo. Que esta Navidad sea un espacio de verdadero descanso, salud y buenos momentos con quienes más quieres.",
    "Ha sido muy gratificante enfrentar metas ambiciosas y ver cómo el equipo crecía con cada reto superado. Te deseo paz en estas fiestas, excelente salud y un año lleno de nuevos proyectos compartidos.",
    "Tu iniciativa y sentido de responsabilidad aportaron estabilidad en los momentos decisivos de este año. Que tengas una Navidad tranquila, buena salud y un año nuevo repleto de oportunidades para seguir creciendo juntos.",
    "Detrás de cada avance que logramos en este proyecto hay horas de trabajo serio y colaboración genuina. Gracias por ser parte clave de ello; te deseo salud, descanso y grandes desafíos para el próximo ciclo.",
    "Cerramos un año intenso con la certeza de haber formado un equipo más sólido y preparado. Que estas fiestas te traigan bienestar, salud para tu hogar y el entusiasmo necesario para los retos que vienen.",
    "Valorar el camino recorrido este año significa reconocer el esfuerzo y la templanza que pusiste en cada tarea. Te deseo una Navidad apacible, salud duradera y un nuevo año en el que sigamos creciendo juntos.",
    "Trabajar bajo retos exigentes confirma lo importante que es rodearse de profesionales íntegros y solidarios. Que disfrutes unas felices fiestas, con mucha salud y metas renovadas para el año que comienza.",
    "Gracias por tu apoyo constante y por haber hecho posible que superáramos juntos un proyecto de alta exigencia. Te deseo una feliz Navidad, descanso merecido, buena salud y nuevos retos que nos sigan impulsando."
  ],
  general: [
    "Que esta Navidad traiga calma a tus días, alegría sincera en tu mesa y razones bonitas para sonreír. Te envío un abrazo cálido y los mejores deseos para el nuevo año.",
    "En esta temporada de luces y cierres, ojalá puedas hacer una pausa, agradecer lo que floreció y abrirle espacio a todo lo bueno que está por llegar. ¡Feliz Navidad!",
    "Te deseo una Nochebuena tranquila, salud de sobra, buena compañía y ese instante de paz que recuerda por qué estas fechas se sienten tan especiales.",
    "Que el próximo capítulo te encuentre con el corazón ligero, metas claras y personas que sumen luz en tu camino. ¡Muy feliz Navidad y próspero inicio de año!",
    "Aunque cada diciembre sea distinto, el deseo sigue siendo el mismo: bienestar, risas honestas y momentos memorables junto a quienes más quieres.",
    "Que la magia sencilla de estas fiestas ilumine tu hogar y te acompañe mucho después de que se apaguen las luces del árbol. ¡Feliz Navidad!"
  ]
};

export const WISHES = [
  "Que no te falte calma cuando el ritmo del año se acelere.",
  "Que una noticia inesperada te saque una gran sonrisa muy pronto.",
  "Que los abrazos largos duren más que las prisas.",
  "Que cada café compartido se convierta en un buen recuerdo.",
  "Que la salud y la paz sean el mejor regalo en tu casa.",
  "Que el próximo año traiga un viaje o una aventura inolvidable.",
  "Que siempre encuentres tiempo para lo que te enciende el alma.",
  "Que tus esfuerzos silenciosos den frutos hermosos.",
  "Que te rodeen conversaciones sinceras y risas contagiosas.",
  "Que tengas noches tranquilas y mañanas con buen propósito.",
  "Que los sueños que aplazaste por fin encuentren su momento.",
  "Que la buena compañía nunca sea una rareza en tu mesa.",
  "Que aprendas algo nuevo que te entusiasme de verdad.",
  "Que las luces de diciembre te recuerden todo lo que lograste.",
  "Que nunca falte una canción bonita para celebrar el camino.",
  "Que tu hogar siempre sea un lugar seguro para volver.",
  "Que la salud y la claridad te acompañen en cada reto del nuevo año.",
  "Que cada proyecto exigente se convierta en un logro compartido.",
  "Que sigamos creciendo juntos con buenos propósitos y metas firmes.",
  "Que estos días de pausa renueven tu energía para todo lo que viene."
];

/* ================= UTILIDADES Y PRNG DETERMINISTA ================= */

export function hashString(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || "");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleIndices(length, rng) {
  const arr = Array.from({ length }, (_, idx) => idx);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function sanitizeText(raw, maxLen = 48) {
  if (!raw || typeof raw !== "string") return "";
  return raw.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen);
}

export function normalizeNameKey(raw) {
  return sanitizeText(raw, 80)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function slugify(text) {
  const cleaned = normalizeNameKey(text).replace(/\s+/g, "_");
  return cleaned || "Especial";
}

export function formatGreeting(name) {
  const clean = sanitizeText(name, 48);
  return clean ? `¡Hola ${clean}, Feliz Navidad!` : "¡Hola, Feliz Navidad!";
}

export function getSeasonalRibbon() {
  const now = new Date();
  const m = now.getMonth();
  const d = now.getDate();
  const h = now.getHours();
  let dayPart = "Buenas noches";
  if (h >= 5 && h < 12) dayPart = "Buenos días";
  else if (h >= 12 && h < 19) dayPart = "Buenas tardes";

  if (m === 11 && d === 24) return `${dayPart} · Feliz Nochebuena`;
  if (m === 11 && d === 25) return `${dayPart} · Feliz Navidad`;
  if (m === 11 && d >= 26) return `${dayPart} · Felices Fiestas`;
  if (m === 11 && d >= 1) return `${dayPart} · Temporada Navideña`;
  return `${dayPart} · Un deseo de Navidad`;
}

/**
 * Reescribe los IDs internos de <defs> y url(#...) para evitar colisiones
 * cuando se renderizan múltiples bolas de nieve SVG en una misma página (p. ej. admin.html).
 */
export function scopeSvgIds(svgString, suffix) {
  const safeSuffix = String(suffix || "s").replace(/[^a-zA-Z0-9_-]/g, "");
  return String(svgString || "")
    .replace(/\bid="([^"]+)"/g, (_, id) => `id="${id}-${safeSuffix}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${id}-${safeSuffix})`);
}

/**
 * Valida y normaliza un correo electrónico en minúsculas sin espacios.
 */
export function sanitizeEmail(raw) {
  if (!raw || typeof raw !== "string") return "";
  const clean = raw.replace(/[\r\n\t\s]+/g, "").toLowerCase().slice(0, 120);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) ? clean : "";
}

/**
 * Analiza texto con cualquiera de estos formatos:
 * - Nombre
 * - Nombre | dedicatoria opcional
 * - Nombre | correo@ejemplo.com
 * - Nombre | correo@ejemplo.com | dedicatoria opcional
 */
export function parseTeamLines(rawText) {
  const lines = String(rawText || "").split(/\r?\n/);
  const list = [];
  const seen = new Set();
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) continue;
    const parts = trimmed.split("|");
    const name = sanitizeText(parts[0] || "", 48);
    if (!name) continue;
    let email = "";
    let customNote = "";
    if (parts.length > 1) {
      const maybeEmail = sanitizeEmail(parts[1] || "");
      if (maybeEmail) {
        email = maybeEmail;
        customNote = parts.length > 2 ? sanitizeText(parts.slice(2).join("|"), 280) : "";
      } else {
        customNote = sanitizeText(parts.slice(1).join("|"), 280);
      }
    }
    const dedupeKey = `${normalizeNameKey(name)}|${email}|${customNote.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    list.push({ name, email, customNote });
    if (list.length >= 120) break;
  }
  return list;
}

function makeShuffledCycle(items, rng) {
  let deck = [];
  let lastPicked = null;
  return function next() {
    if (deck.length === 0) {
      deck = items.slice();
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = deck[i];
        deck[i] = deck[j];
        deck[j] = tmp;
      }
      if (deck.length > 1 && deck[0] === lastPicked) {
        const swapIdx = 1 + Math.floor(rng() * (deck.length - 1));
        const tmp = deck[0];
        deck[0] = deck[swapIdx];
        deck[swapIdx] = tmp;
      }
    }
    lastPicked = deck.shift();
    return lastPicked;
  };
}

/**
 * Intercala de forma equilibrada Perú (7, incl. Arequipa), Mundo (5) y Clásicas (8)
 * para que hasta 20 personas reciban 20 bolas de nieve distintas y equilibradas.
 */
function buildBalancedSceneDeck(rng) {
  const peru = [];
  const mundo = [];
  const clasica = [];
  GLOBE_SCENES.forEach((s, idx) => {
    if (s.category === "peru") peru.push(idx);
    else if (s.category === "mundo") mundo.push(idx);
    else clasica.push(idx);
  });

  const shuffleInPlace = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  };

  shuffleInPlace(peru);
  shuffleInPlace(mundo);
  shuffleInPlace(clasica);

  const pattern = [
    "peru", "mundo", "clasica", "peru", "clasica",
    "mundo", "peru", "clasica", "mundo", "peru",
    "clasica", "peru", "mundo", "clasica", "peru",
    "clasica", "mundo", "peru", "clasica", "clasica"
  ];
  const buckets = { peru, mundo, clasica };
  const deck = [];
  for (const cat of pattern) {
    if (buckets[cat].length > 0) deck.push(buckets[cat].shift());
  }
  for (const cat of ["peru", "mundo", "clasica"]) {
    while (buckets[cat].length > 0) deck.push(buckets[cat].shift());
  }
  return deck;
}

export function getMessagePool(relation) {
  if (relation && MESSAGES[relation]) return MESSAGES[relation];
  return MESSAGES.trabajo;
}

export function assignTeamRoster({
  members = [],
  sender = "",
  relation = "trabajo",
  seed = "nav2026",
  teamTitle = "Nuestro Equipo",
  googleClientId = ""
}) {
  const safeRelation = MESSAGES[relation] ? relation : "trabajo";
  const safeSender = sanitizeText(sender, 48);
  const safeTitle = sanitizeText(teamTitle, 60) || "Nuestro Equipo";
  const safeSeed = sanitizeText(String(seed || "nav2026"), 24) || "nav2026";
  const safeClientId = sanitizeText(String(googleClientId || ""), 120);

  const rng = mulberry32(hashString(`roster|${safeSeed}|${safeRelation}|${safeTitle}`));
  const nextTheme = makeShuffledCycle(THEMES.map((_, i) => i), rng);
  const nextBase = makeShuffledCycle(GLOBE_BASES.map((_, i) => i), rng);
  const nextSnow = makeShuffledCycle(SNOW_STYLES.map((_, i) => i), rng);
  const nextPlate = makeShuffledCycle(GLOBE_PLATES.map((_, i) => i), rng);
  const pool = getMessagePool(safeRelation);
  const nextMsg = makeShuffledCycle(pool.map((_, i) => i), rng);

  let sceneQueue = [];
  const nextScene = () => {
    if (sceneQueue.length === 0) {
      sceneQueue = buildBalancedSceneDeck(rng);
    }
    return sceneQueue.shift();
  };

  const assignedMembers = members
    .map((m) => ({
      name: sanitizeText(m.name || m.recipient || "", 48),
      email: sanitizeEmail(m.email || ""),
      emailHash: sanitizeText(String(m.emailHash || ""), 24),
      customNote: sanitizeText(m.customNote || m.note || "", 280),
      sceneIdx: Number.isInteger(m.sceneIdx) ? m.sceneIdx : -1,
      themeIdx: Number.isInteger(m.themeIdx) ? m.themeIdx : -1,
      baseIdx: Number.isInteger(m.baseIdx) ? m.baseIdx : -1,
      snowIdx: Number.isInteger(m.snowIdx) ? m.snowIdx : -1,
      plateIdx: Number.isInteger(m.plateIdx) ? m.plateIdx : -1,
      msgIdx: Number.isInteger(m.msgIdx) ? m.msgIdx : -1
    }))
    .filter((m) => m.name.length > 0)
    .map((m) => ({
      name: m.name,
      email: m.email,
      emailHash: m.emailHash,
      customNote: m.customNote,
      sceneIdx: m.sceneIdx >= 0 && m.sceneIdx < GLOBE_SCENES.length ? m.sceneIdx : nextScene(),
      themeIdx: m.themeIdx >= 0 && m.themeIdx < THEMES.length ? m.themeIdx : nextTheme(),
      baseIdx: m.baseIdx >= 0 && m.baseIdx < GLOBE_BASES.length ? m.baseIdx : nextBase(),
      snowIdx: m.snowIdx >= 0 && m.snowIdx < SNOW_STYLES.length ? m.snowIdx : nextSnow(),
      plateIdx: m.plateIdx >= 0 && m.plateIdx < GLOBE_PLATES.length ? m.plateIdx : nextPlate(),
      msgIdx: m.msgIdx >= 0 && m.msgIdx < pool.length ? m.msgIdx : nextMsg()
    }));

  return {
    teamTitle: safeTitle,
    sender: safeSender,
    relation: safeRelation,
    seed: safeSeed,
    googleClientId: safeClientId,
    members: assignedMembers
  };
}

export function resolveCardPresentation(cfg) {
  const recipient = sanitizeText(cfg.recipient || cfg.name || "", 48);
  const relation = MESSAGES[cfg.relation] ? cfg.relation : "general";
  const seedKey = `${normalizeNameKey(recipient) || "navidad"}|${cfg.seed ?? 1}`;
  const rng = mulberry32(hashString(seedKey));

  const themeIdx = Number.isInteger(cfg.themeIdx) && cfg.themeIdx >= 0 && cfg.themeIdx < THEMES.length
    ? cfg.themeIdx
    : Math.floor(rng() * THEMES.length);
  const sceneIdx = Number.isInteger(cfg.sceneIdx) && cfg.sceneIdx >= 0 && cfg.sceneIdx < GLOBE_SCENES.length
    ? cfg.sceneIdx
    : Math.floor(rng() * GLOBE_SCENES.length);
  const baseIdx = Number.isInteger(cfg.baseIdx) && cfg.baseIdx >= 0 && cfg.baseIdx < GLOBE_BASES.length
    ? cfg.baseIdx
    : Math.floor(rng() * GLOBE_BASES.length);
  const snowIdx = Number.isInteger(cfg.snowIdx) && cfg.snowIdx >= 0 && cfg.snowIdx < SNOW_STYLES.length
    ? cfg.snowIdx
    : Math.floor(rng() * SNOW_STYLES.length);
  const plateIdx = Number.isInteger(cfg.plateIdx) && cfg.plateIdx >= 0 && cfg.plateIdx < GLOBE_PLATES.length
    ? cfg.plateIdx
    : Math.floor(rng() * GLOBE_PLATES.length);

  const pool = getMessagePool(relation);
  const msgIdx = Number.isInteger(cfg.msgIdx) && cfg.msgIdx >= 0 && cfg.msgIdx < pool.length
    ? cfg.msgIdx
    : Math.floor(rng() * pool.length);

  const year = new Date().getFullYear();
  const wishOrder = shuffleIndices(WISHES.length, rng);

  return {
    theme: THEMES[themeIdx],
    themeIdx,
    globe: GLOBE_SCENES[sceneIdx],
    sceneIdx,
    base: GLOBE_BASES[baseIdx],
    baseIdx,
    snowStyle: SNOW_STYLES[snowIdx],
    snowIdx,
    plateIdx,
    plateText: GLOBE_PLATES[plateIdx](year),
    msgIdx,
    message: pool[msgIdx],
    greeting: formatGreeting(recipient),
    wishOrder
  };
}

/**
 * Distancia de edición Levenshtein (pura, acotada) para tolerar pequeños errores tipográficos.
 */
export function levenshtein(a, b) {
  const s = String(a || "");
  const t = String(b || "");
  if (s === t) return 0;
  if (!s.length) return t.length;
  if (!t.length) return s.length;

  const prev = new Array(t.length + 1);
  const curr = new Array(t.length + 1);
  for (let j = 0; j <= t.length; j++) prev[j] = j;

  for (let i = 1; i <= s.length; i++) {
    curr[0] = i;
    const sc = s.charCodeAt(i - 1);
    for (let j = 1; j <= t.length; j++) {
      const cost = sc === t.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= t.length; j++) prev[j] = curr[j];
  }
  return prev[t.length];
}

/**
 * Busca integrantes en la lista del equipo tolerando tildes, mayúsculas,
 * prefijos, apellidos y errores de 1 carácter en palabras de 4+ letras.
 */
export function matchTeamMembers(members = [], rawQuery = "") {
  const list = Array.isArray(members) ? members : [];
  const query = normalizeNameKey(rawQuery);
  if (!query) {
    return { exact: null, matches: list.slice() };
  }

  let exact = null;
  const queryTokens = query.split(" ").filter(Boolean);
  const ranked = [];

  for (let i = 0; i < list.length; i++) {
    const member = list[i];
    const key = normalizeNameKey(member.name);
    if (!key) continue;

    if (key === query) {
      if (!exact) exact = member;
      ranked.push({ member, score: 0, idx: i });
      continue;
    }

    if (key.includes(query)) {
      ranked.push({ member, score: key.startsWith(query) ? 1 : 2, idx: i });
      continue;
    }

    if (key.length >= 3 && query.includes(key)) {
      ranked.push({ member, score: 3, idx: i });
      continue;
    }

    const memberTokens = key.split(" ").filter(Boolean);
    let allTokensMatched = true;
    let fuzzyPenalty = 0;

    for (const qt of queryTokens) {
      let tokenMatched = false;
      let bestCost = 2;

      for (const mt of memberTokens) {
        if (mt === qt || mt.startsWith(qt)) {
          tokenMatched = true;
          bestCost = Math.min(bestCost, mt === qt ? 0 : 0.4);
          break;
        }
        if (qt.length >= 4 && mt.length >= 4 && Math.abs(qt.length - mt.length) <= 1) {
          const dist = levenshtein(qt, mt);
          if (dist <= 1) {
            tokenMatched = true;
            bestCost = Math.min(bestCost, 1);
          }
        }
      }

      if (!tokenMatched) {
        allTokensMatched = false;
        break;
      }
      fuzzyPenalty += bestCost;
    }

    if (allTokensMatched) {
      ranked.push({ member, score: 4 + fuzzyPenalty, idx: i });
    }
  }

  ranked.sort((a, b) => (a.score - b.score) || (a.idx - b.idx));
  return {
    exact,
    matches: ranked.map((r) => r.member)
  };
}

/**
 * Busca un único integrante a partir del nombre escrito manualmente sin revelar
 * listas ni permitir coincidencia por subcadenas o prefijos cortos (anti-fuga).
 */
export function findTeamMemberByTypedName(members = [], rawQuery = "") {
  const list = Array.isArray(members) ? members : [];
  const query = normalizeNameKey(rawQuery);
  if (!query) return { status: "empty", member: null, candidates: [] };
  if (query.length < 2) return { status: "not_found", member: null, candidates: [] };

  const queryTokens = query.split(" ").filter(Boolean);
  const tokenMatches = (a, b) => {
    if (a === b) return true;
    return a.length >= 4 && b.length >= 4 && Math.abs(a.length - b.length) <= 1 && levenshtein(a, b) <= 1;
  };

  // Paso 1: cada palabra escrita coincide con una palabra completa del integrante
  // (ej. "Gonzalo" devuelve [Gonzalo, Luis Gonzalo] para elegir con privacidad)
  const wholeMatches = list
    .map((m, idx) => {
      const mKey = normalizeNameKey(m.name);
      const mt = mKey.split(" ").filter(Boolean);
      const ok = mt.length > 0 && queryTokens.every((qt) => mt.some((t) => tokenMatches(qt, t)));
      return ok ? { member: m, exact: mKey === query, idx } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (Number(b.exact) - Number(a.exact)) || (a.idx - b.idx))
    .map((entry) => entry.member);

  if (wholeMatches.length === 1) {
    return { status: "matched", member: wholeMatches[0], candidates: wholeMatches };
  }
  if (wholeMatches.length > 1) {
    return { status: "ambiguous", member: null, candidates: wholeMatches };
  }

  // Paso 2: cobertura inversa (nombre completo escrito cubre todas las palabras del registro)
  const revScored = list
    .map((m, idx) => {
      const mt = normalizeNameKey(m.name).split(" ").filter(Boolean);
      const ok = mt.length > 0 && mt.every((t) => queryTokens.some((qt) => tokenMatches(t, qt)));
      return ok ? { member: m, score: mt.length, idx } : null;
    })
    .filter(Boolean);

  if (revScored.length > 0) {
    const maxTokens = Math.max(...revScored.map((r) => r.score));
    const bestRev = revScored
      .filter((r) => r.score === maxTokens)
      .sort((a, b) => a.idx - b.idx)
      .map((r) => r.member);
    if (bestRev.length === 1) {
      return { status: "matched", member: bestRev[0], candidates: bestRev };
    }
    return { status: "ambiguous", member: null, candidates: bestRev };
  }

  return { status: "not_found", member: null, candidates: [] };
}

/**
 * Calcula una huella corta (12 hex, 48 bits) del correo normalizado + seed
 * usando SHA-256 (o doble FNV-1a si WebCrypto no está disponible en HTTP inseguro),
 * para no exponer correos en texto plano dentro del enlace compartido.
 */
export async function hashEmail(email, seed = "nav2026") {
  const clean = sanitizeEmail(email);
  if (!clean) return "";
  const input = `${String(seed || "nav2026")}|${clean}`;
  if (globalThis.crypto && globalThis.crypto.subtle && typeof TextEncoder !== "undefined") {
    try {
      const data = new TextEncoder().encode(input);
      const buf = await globalThis.crypto.subtle.digest("SHA-256", data);
      const bytes = new Uint8Array(buf);
      let hex = "";
      for (let i = 0; i < 6; i++) {
        hex += bytes[i].toString(16).padStart(2, "0");
      }
      return hex;
    } catch (err) {}
  }
  const h1 = hashString(input).toString(16).padStart(8, "0");
  const h2 = hashString(`fb|${input}`).toString(16).padStart(8, "0").slice(0, 4);
  return `${h1}${h2}`;
}

/**
 * Decodifica el payload UTF-8 del JWT devuelto por Google Identity Services (gsi/client).
 */
export function parseGoogleJwt(credential) {
  if (!credential || typeof credential !== "string") return null;
  const parts = credential.split(".");
  if (parts.length < 2) return null;
  try {
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
    const binary = atob(b64 + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const jsonText = new TextDecoder("utf-8").decode(bytes);
    const payload = JSON.parse(jsonText);
    if (!payload || typeof payload !== "object") return null;
    const email = sanitizeEmail(payload.email || "");
    if (!email) return null;
    return {
      email,
      emailVerified: Boolean(payload.email_verified),
      name: sanitizeText(payload.name || payload.given_name || "", 48),
      givenName: sanitizeText(payload.given_name || "", 32)
    };
  } catch (err) {
    return null;
  }
}


