(function (global) {
    'use strict';

    function getPmSvg() {
        return `
<svg class="weapon-blueprint" viewBox="0 0 640 370" role="group" aria-label="Інтерактивна схема 9-мм пістолета Макарова">
    <defs>
        <pattern id="pm-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(140, 196, 255, 0.08)" stroke-width="1"/>
        </pattern>
        <linearGradient id="metalGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="rgba(140, 196, 255, 0.24)"/>
            <stop offset="100%" stop-color="rgba(16, 42, 82, 0.42)"/>
        </linearGradient>
        <linearGradient id="gripGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="rgba(196, 128, 72, 0.34)"/>
            <stop offset="100%" stop-color="rgba(120, 68, 34, 0.45)"/>
        </linearGradient>
    </defs>

    <rect x="0" y="0" width="640" height="370" rx="16" fill="url(#pm-grid)"/>

    <!-- Осьові напрямні креслення -->
    <line x1="36" y1="108" x2="604" y2="108" stroke="rgba(140, 196, 255, 0.16)" stroke-dasharray="6 6"/>
    <text x="20" y="28" class="svg-caption">9-ММ ПІСТОЛЕТ МАКАРОВА (ПМ) · СХЕМА ВУЗЛІВ</text>

    <!-- 1. Рамка зі стволом і спусковою скобою -->
    <g class="svg-part" data-part-id="pm-frame" tabindex="0" role="button" aria-label="1. Рамка зі стволом і спусковою скобою">
        <!-- Ствол (проглядається всередині) -->
        <rect x="78" y="96" width="256" height="22" rx="4" class="part-fill-sub"/>
        <line x1="88" y1="103" x2="320" y2="103" class="part-detail-line"/>
        <line x1="88" y1="111" x2="320" y2="111" class="part-detail-line"/>
        <!-- Рамка та основа руків'я -->
        <path d="M 118 134 L 466 134 C 482 134 494 146 490 162 L 456 320 L 352 320 L 382 192 L 326 192 L 326 164 L 118 164 Z" class="part-fill"/>
        <!-- Спускова скоба -->
        <path d="M 218 164 L 218 206 C 218 228 236 242 260 242 L 348 242 L 360 198 L 342 198 L 333 226 L 260 226 C 244 226 234 217 234 204 L 234 164 Z" class="part-fill"/>
    </g>

    <!-- 2. Затвор з ударником, викидачем і запобіжником -->
    <g class="svg-part" data-part-id="pm-slide" tabindex="0" role="button" aria-label="2. Затвор з ударником, викидачем і запобіжником">
        <!-- Корпус затвора -->
        <path d="M 74 78 L 462 78 L 484 90 L 484 134 L 74 134 Z" class="part-fill"/>
        <!-- Мушка та цілик -->
        <path d="M 88 78 L 96 66 L 108 66 L 112 78 Z" class="part-fill-sub"/>
        <path d="M 436 78 L 440 67 L 456 67 L 460 78 Z" class="part-fill-sub"/>
        <!-- Вікно для викидання гільз -->
        <rect x="256" y="84" width="76" height="22" rx="4" class="part-cutout"/>
        <!-- Викидач -->
        <rect x="334" y="92" width="44" height="9" rx="3" class="part-accent"/>
        <!-- Насічки затвора -->
        <g class="part-detail-line">
            <line x1="386" y1="88" x2="386" y2="124"/>
            <line x1="395" y1="88" x2="395" y2="124"/>
            <line x1="404" y1="88" x2="404" y2="124"/>
            <line x1="413" y1="88" x2="413" y2="124"/>
            <line x1="422" y1="88" x2="422" y2="124"/>
        </g>
        <!-- Прапорець запобіжника -->
        <path d="M 438 98 L 474 92 L 476 110 L 444 114 Z" class="part-accent"/>
        <!-- Ударник (пунктир усередині) -->
        <line x1="340" y1="107" x2="466" y2="107" stroke-dasharray="4 3" class="part-accent-stroke"/>
    </g>

    <!-- 3. Зворотна пружина -->
    <g class="svg-part" data-part-id="pm-spring" tabindex="0" role="button" aria-label="3. Зворотна пружина">
        <rect x="92" y="92" width="142" height="30" rx="6" fill="transparent"/>
        <path d="M 98 119 L 108 94 L 118 119 L 128 94 L 138 119 L 148 94 L 158 119 L 168 94 L 178 119 L 188 94 L 198 119 L 208 94 L 218 119 L 228 94"
              fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" class="part-spring"/>
    </g>

    <!-- 4. Ударно-спусковий механізм (УСМ) -->
    <g class="svg-part" data-part-id="pm-usm" tabindex="0" role="button" aria-label="4. Ударно-спусковий механізм">
        <!-- Спусковий гачок -->
        <path d="M 294 164 L 314 164 C 306 184 306 202 316 216 L 298 218 C 287 202 287 182 294 164 Z" class="part-accent"/>
        <!-- Спускова тяга з важелем взводу -->
        <path d="M 308 164 L 418 148 L 424 156 L 312 173 Z" class="part-fill-sub"/>
        <!-- Шептало -->
        <path d="M 418 134 L 456 134 L 452 146 L 420 146 Z" class="part-accent"/>
        <!-- Курок -->
        <path d="M 468 124 C 482 108 504 110 510 124 C 514 134 504 148 486 150 L 466 144 Z" class="part-accent"/>
        <!-- Бойова пружина всередині руків'я -->
        <path d="M 454 156 L 434 268 L 444 270 L 464 158 Z" class="part-fill-sub"/>
    </g>

    <!-- 5. Руків'я з гвинтом -->
    <g class="svg-part" data-part-id="pm-grip" tabindex="0" role="button" aria-label="5. Руків'я з гвинтом">
        <path d="M 380 162 L 494 156 C 504 156 508 166 504 178 L 466 322 C 463 332 454 336 444 336 L 352 336 C 344 336 340 328 342 318 L 374 172 C 375 166 377 162 380 162 Z"
              fill="url(#gripGrad)" class="part-grip-stroke"/>
        <!-- Емблема та гвинт руків'я -->
        <circle cx="426" cy="238" r="18" class="part-detail-ring"/>
        <circle cx="426" cy="238" r="6" class="part-accent"/>
        <line x1="421" y1="238" x2="431" y2="238" class="part-detail-line"/>
        <!-- Антабка -->
        <circle cx="456" cy="322" r="5" class="part-detail-ring"/>
    </g>

    <!-- 6. Затворна затримка -->
    <g class="svg-part" data-part-id="pm-slide-stop" tabindex="0" role="button" aria-label="6. Затворна затримка">
        <path d="M 322 134 L 382 134 L 382 146 L 348 146 L 348 156 L 322 156 Z" class="part-accent"/>
        <circle cx="334" cy="145" r="4" class="part-cutout"/>
    </g>

    <!-- 7. Магазин -->
    <g class="svg-part" data-part-id="pm-mag" tabindex="0" role="button" aria-label="7. Магазин">
        <!-- Контур магазина всередині руків'я + кришка знизу -->
        <path d="M 390 174 L 444 174 L 414 334 L 358 334 Z" stroke-dasharray="5 4" class="part-mag-ghost"/>
        <!-- Кришка магазина -->
        <path d="M 342 334 L 448 334 L 446 348 L 336 348 C 330 348 328 339 334 336 Z" class="part-accent"/>
        <!-- Набої схематично -->
        <g class="part-detail-line">
            <line x1="392" y1="194" x2="430" y2="194"/>
            <line x1="387" y1="214" x2="425" y2="214"/>
            <line x1="382" y1="234" x2="420" y2="234"/>
            <line x1="377" y1="254" x2="415" y2="254"/>
        </g>
    </g>

    <!-- Інтерактивні номерні маркери 1–7 -->
    <g class="svg-pins">
        <g class="svg-pin" data-part-id="pm-frame" transform="translate(230, 232)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">1</text>
        </g>
        <g class="svg-pin" data-part-id="pm-slide" transform="translate(362, 68)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">2</text>
        </g>
        <g class="svg-pin" data-part-id="pm-spring" transform="translate(158, 108)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">3</text>
        </g>
        <g class="svg-pin" data-part-id="pm-usm" transform="translate(502, 126)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">4</text>
        </g>
        <g class="svg-pin" data-part-id="pm-grip" transform="translate(476, 246)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">5</text>
        </g>
        <g class="svg-pin" data-part-id="pm-slide-stop" transform="translate(352, 144)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">6</text>
        </g>
        <g class="svg-pin" data-part-id="pm-mag" transform="translate(364, 344)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">7</text>
        </g>
    </g>
</svg>`;
    }

    function getAks74uSvg() {
        return `
<svg class="weapon-blueprint" viewBox="0 0 760 360" role="group" aria-label="Інтерактивна схема 5,45-мм автомата АКС-74У">
    <defs>
        <pattern id="aks-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(140, 196, 255, 0.08)" stroke-width="1"/>
        </pattern>
        <linearGradient id="woodGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="rgba(204, 134, 68, 0.38)"/>
            <stop offset="100%" stop-color="rgba(130, 74, 32, 0.48)"/>
        </linearGradient>
    </defs>

    <rect x="0" y="0" width="760" height="360" rx="16" fill="url(#aks-grid)"/>
    <line x1="24" y1="146" x2="736" y2="146" stroke="rgba(140, 196, 255, 0.16)" stroke-dasharray="6 6"/>
    <text x="20" y="28" class="svg-caption">5,45-ММ АВТОМАТ АКС-74У · СХЕМА ОСНОВНИХ ЧАСТИН</text>

    <!-- 1. Ствол, ствольна коробка, приціл, складаний приклад, пістолетна рукоятка -->
    <g class="svg-part" data-part-id="aks-receiver" tabindex="0" role="button" aria-label="1. Ствол зі ствольною коробкою, прицільним пристроєм, складаним прикладом і рукояткою">
        <!-- Складаний рамковий металевий приклад -->
        <path d="M 38 148 L 222 136 L 222 172 L 54 226 L 38 226 Z" class="part-fill"/>
        <polygon points="56,162 204,148 204,164 68,206" class="part-cutout"/>
        <!-- Шарнір приклада -->
        <rect x="218" y="134" width="14" height="44" rx="3" class="part-fill-sub"/>
        <!-- Ствольна коробка -->
        <path d="M 232 132 L 486 132 L 486 184 L 232 184 Z" class="part-fill"/>
        <!-- Ствол укорочений (206,5 мм) -->
        <rect x="486" y="138" width="152" height="16" rx="2" class="part-fill-sub"/>
        <!-- Основа мушки / газова камера (суміщена на АКС-74У) -->
        <path d="M 594 138 L 594 102 L 622 102 L 628 138 Z" class="part-fill"/>
        <line x1="608" y1="102" x2="608" y2="86" stroke-width="3" class="part-accent-stroke"/>
        <!-- Пістолетна рукоятка -->
        <path d="M 272 184 L 314 184 L 290 278 C 288 286 280 288 272 288 L 252 288 C 244 288 242 280 245 272 Z" fill="url(#woodGrad)" class="part-grip-stroke"/>
        <!-- Спускова скоба -->
        <path d="M 314 184 L 314 214 L 366 214 L 366 184" fill="none" stroke-width="3" class="part-detail-line"/>
    </g>

    <!-- 2. Полум'ягасник (дульний пристрій-допалювач) -->
    <g class="svg-part" data-part-id="aks-muzzle" tabindex="0" role="button" aria-label="2. Полум'ягасник (дульний пристрій-допалювач)">
        <path d="M 638 134 L 682 134 L 716 124 L 722 124 L 722 168 L 716 168 L 682 158 L 638 158 Z" class="part-accent"/>
        <rect x="648" y="139" width="28" height="14" rx="2" class="part-cutout"/>
    </g>

    <!-- 3. Кришка ствольної коробки на шарнірі з перекидним ціликом -->
    <g class="svg-part" data-part-id="aks-cover" tabindex="0" role="button" aria-label="3. Кришка ствольної коробки з перекидним ціликом">
        <path d="M 234 132 L 244 106 L 494 106 L 494 132 Z" class="part-fill"/>
        <!-- Шарнір кришки спереду -->
        <circle cx="494" cy="114" r="7" class="part-accent"/>
        <!-- Перекидний цілик П / 5 -->
        <path d="M 436 106 L 444 88 L 468 88 L 474 106 Z" class="part-accent"/>
        <text x="455" y="101" text-anchor="middle" class="svg-mini-label">П/5</text>
    </g>

    <!-- 4. Затворна рама з газовим поршнем -->
    <g class="svg-part" data-part-id="aks-carrier" tabindex="0" role="button" aria-label="4. Затворна рама з газовим поршнем">
        <path d="M 332 134 L 468 134 L 468 154 L 332 154 Z" class="part-fill-sub"/>
        <!-- Рукоятка перезаряджання -->
        <path d="M 404 140 L 434 140 L 438 150 L 404 150 Z" class="part-accent"/>
        <!-- Шток і газовий поршень -->
        <rect x="468" y="114" width="122" height="9" rx="3" class="part-accent"/>
        <rect x="572" y="110" width="22" height="17" rx="3" class="part-accent"/>
    </g>

    <!-- 5. Затвор -->
    <g class="svg-part" data-part-id="aks-bolt" tabindex="0" role="button" aria-label="5. Затвор з ударником і викидачем">
        <rect x="382" y="138" width="76" height="16" rx="4" class="part-accent"/>
        <line x1="390" y1="146" x2="452" y2="146" stroke-dasharray="4 2" class="part-detail-line"/>
    </g>

    <!-- 6. Зворотний механізм -->
    <g class="svg-part" data-part-id="aks-recoil" tabindex="0" role="button" aria-label="6. Зворотний механізм">
        <path d="M 242 124 L 250 112 L 258 124 L 266 112 L 274 124 L 282 112 L 290 124 L 298 112 L 306 124 L 314 112 L 322 124 L 330 112 L 338 124 L 346 112 L 354 124"
              fill="none" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" class="part-spring"/>
        <rect x="234" y="115" width="10" height="12" rx="2" class="part-accent"/>
    </g>

    <!-- 7. Газова трубка зі ствольною накладкою -->
    <g class="svg-part" data-part-id="aks-gas-tube" tabindex="0" role="button" aria-label="7. Газова трубка зі ствольною накладкою">
        <path d="M 498 108 L 592 108 L 592 134 L 498 134 Z" fill="url(#woodGrad)" class="part-grip-stroke"/>
        <line x1="510" y1="121" x2="580" y2="121" class="part-detail-line"/>
    </g>

    <!-- 8. Ударно-спусковий механізм (УСМ) -->
    <g class="svg-part" data-part-id="aks-usm" tabindex="0" role="button" aria-label="8. Ударно-спусковий механізм">
        <!-- Внутрішній контур УСМ -->
        <rect x="292" y="156" width="84" height="24" rx="5" class="part-fill-sub"/>
        <!-- Спусковий гачок -->
        <path d="M 334 184 L 346 184 C 340 198 340 206 348 210 L 336 212 C 328 205 328 195 334 184 Z" class="part-accent"/>
        <!-- Перевідник вогню (АВ / ОД / Зап.) -->
        <path d="M 290 162 L 372 152 L 376 162 L 294 172 Z" class="part-accent"/>
    </g>

    <!-- 9. Цівка -->
    <g class="svg-part" data-part-id="aks-handguard" tabindex="0" role="button" aria-label="9. Цівка">
        <path d="M 490 152 L 594 152 L 588 182 L 490 182 Z" fill="url(#woodGrad)" class="part-grip-stroke"/>
        <rect x="516" y="162" width="46" height="8" rx="4" class="part-cutout"/>
    </g>

    <!-- 10. Магазин на 30 набоїв -->
    <g class="svg-part" data-part-id="aks-mag" tabindex="0" role="button" aria-label="10. Магазин">
        <path d="M 404 184 L 466 184 C 470 232 484 278 512 316 L 452 332 C 422 288 408 238 404 184 Z" fill="url(#woodGrad)" class="part-grip-stroke"/>
        <!-- Защіпка магазина -->
        <rect x="388" y="184" width="14" height="16" rx="2" class="part-accent"/>
        <!-- Кришка магазина -->
        <path d="M 448 328 L 516 310 L 520 320 L 452 338 Z" class="part-accent"/>
    </g>

    <!-- Інтерактивні номерні маркери 1–10 -->
    <g class="svg-pins">
        <g class="svg-pin" data-part-id="aks-receiver" transform="translate(130, 174)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">1</text>
        </g>
        <g class="svg-pin" data-part-id="aks-muzzle" transform="translate(686, 146)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">2</text>
        </g>
        <g class="svg-pin" data-part-id="aks-cover" transform="translate(366, 94)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">3</text>
        </g>
        <g class="svg-pin" data-part-id="aks-carrier" transform="translate(460, 142)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">4</text>
        </g>
        <g class="svg-pin" data-part-id="aks-bolt" transform="translate(412, 148)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">5</text>
        </g>
        <g class="svg-pin" data-part-id="aks-recoil" transform="translate(290, 118)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">6</text>
        </g>
        <g class="svg-pin" data-part-id="aks-gas-tube" transform="translate(546, 102)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">7</text>
        </g>
        <g class="svg-pin" data-part-id="aks-usm" transform="translate(338, 198)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">8</text>
        </g>
        <g class="svg-pin" data-part-id="aks-handguard" transform="translate(542, 174)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">9</text>
        </g>
        <g class="svg-pin" data-part-id="aks-mag" transform="translate(454, 266)">
            <circle r="13" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">10</text>
        </g>
    </g>
</svg>`;
    }

    const api = {
        getPmSvg,
        getAks74uSvg
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (global) {
        global.WEAPON_SVG = api;
    }
})(typeof window !== 'undefined' ? window : globalThis);
