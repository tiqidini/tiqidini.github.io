(function (global) {
    'use strict';

    function getPmSvg() {
        return `
<svg class="weapon-blueprint weapon-blueprint-hd" viewBox="0 0 800 450" role="group" aria-label="Інтерактивна схема 9-мм пістолета Макарова">
    <defs>
        <clipPath id="pm-bp-clip">
            <rect x="0" y="0" width="800" height="450" rx="14"/>
        </clipPath>
        <linearGradient id="pmCaptionGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="rgba(4, 12, 26, 0.86)"/>
            <stop offset="100%" stop-color="rgba(4, 12, 26, 0)"/>
        </linearGradient>
    </defs>

    <g clip-path="url(#pm-bp-clip)">
        <image href="weapons/pm-blueprint.webp" x="0" y="0" width="800" height="450" preserveAspectRatio="xMidYMid slice"/>
        <rect x="0" y="0" width="800" height="44" fill="url(#pmCaptionGrad)"/>
    </g>

    <text x="18" y="26" class="svg-caption">9-ММ ПІСТОЛЕТ МАКАРОВА (ПМ) · СХЕМА ВУЗЛІВ</text>

    <!-- 1. Рамка зі стволом і спусковою скобою -->
    <g class="svg-part" data-part-id="pm-frame" tabindex="0" role="button" aria-label="1. Рамка зі стволом і спусковою скобою">
        <path d="M 185 100 L 428 100 L 428 134 L 460 134 L 460 256 L 336 256 L 336 164 L 278 156 L 185 132 Z" class="part-hotspot"/>
        <line x1="326" y1="264" x2="356" y2="234" class="pin-leader"/>
    </g>

    <!-- 2. Затвор з ударником, викидачем і запобіжником -->
    <g class="svg-part" data-part-id="pm-slide" tabindex="0" role="button" aria-label="2. Затвор з ударником, викидачем і запобіжником">
        <path d="M 176 74 L 584 74 L 610 100 L 616 146 L 444 146 L 444 128 L 176 128 Z" class="part-hotspot"/>
        <line x1="342" y1="52" x2="342" y2="86" class="pin-leader"/>
    </g>

    <!-- 3. Зворотна пружина -->
    <g class="svg-part" data-part-id="pm-spring" tabindex="0" role="button" aria-label="3. Зворотна пружина">
        <rect x="186" y="128" width="218" height="30" rx="8" class="part-hotspot"/>
        <line x1="252" y1="202" x2="278" y2="152" class="pin-leader"/>
    </g>

    <!-- 4. Ударно-спусковий механізм (УСМ) -->
    <g class="svg-part" data-part-id="pm-usm" tabindex="0" role="button" aria-label="4. Ударно-спусковий механізм">
        <path d="M 374 172 L 428 172 L 428 238 L 374 238 Z" class="part-hotspot"/>
        <path d="M 526 94 L 624 94 L 624 196 L 526 196 Z" class="part-hotspot"/>
        <line x1="654" y1="126" x2="612" y2="122" class="pin-leader"/>
    </g>

    <!-- 5. Руків'я з гвинтом -->
    <g class="svg-part" data-part-id="pm-grip" tabindex="0" role="button" aria-label="5. Руків'я з гвинтом">
        <path d="M 472 178 L 598 182 L 628 340 L 622 390 L 502 396 L 468 202 Z" class="part-hotspot"/>
        <line x1="668" y1="286" x2="604" y2="286" class="pin-leader"/>
    </g>

    <!-- 6. Затворна затримка -->
    <g class="svg-part" data-part-id="pm-slide-stop" tabindex="0" role="button" aria-label="6. Затворна затримка">
        <rect x="448" y="150" width="44" height="30" rx="7" class="part-hotspot"/>
        <line x1="470" y1="52" x2="470" y2="154" class="pin-leader"/>
    </g>

    <!-- 7. Магазин -->
    <g class="svg-part" data-part-id="pm-mag" tabindex="0" role="button" aria-label="7. Магазин">
        <path d="M 494 224 L 560 220 L 584 402 L 494 402 Z" class="part-hotspot"/>
        <line x1="448" y1="358" x2="516" y2="342" class="pin-leader"/>
    </g>

    <!-- Інтерактивні номерні маркери 1–7 -->
    <g class="svg-pins">
        <g class="svg-pin" data-part-id="pm-frame" transform="translate(316, 274)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">1</text>
        </g>
        <g class="svg-pin" data-part-id="pm-slide" transform="translate(342, 46)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">2</text>
        </g>
        <g class="svg-pin" data-part-id="pm-spring" transform="translate(246, 214)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">3</text>
        </g>
        <g class="svg-pin" data-part-id="pm-usm" transform="translate(668, 126)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">4</text>
        </g>
        <g class="svg-pin" data-part-id="pm-grip" transform="translate(682, 286)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">5</text>
        </g>
        <g class="svg-pin" data-part-id="pm-slide-stop" transform="translate(470, 46)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">6</text>
        </g>
        <g class="svg-pin" data-part-id="pm-mag" transform="translate(434, 362)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">7</text>
        </g>
    </g>
</svg>`;
    }

    function getAks74uSvg() {
        return `
<svg class="weapon-blueprint weapon-blueprint-hd" viewBox="0 0 800 450" role="group" aria-label="Інтерактивна схема 5,45-мм автомата АКС-74У">
    <defs>
        <clipPath id="aks-bp-clip">
            <rect x="0" y="0" width="800" height="450" rx="14"/>
        </clipPath>
        <linearGradient id="aksCaptionGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="rgba(4, 12, 26, 0.86)"/>
            <stop offset="100%" stop-color="rgba(4, 12, 26, 0)"/>
        </linearGradient>
    </defs>

    <g clip-path="url(#aks-bp-clip)">
        <image href="weapons/aks74u-blueprint.webp" x="0" y="0" width="800" height="450" preserveAspectRatio="xMidYMid slice"/>
        <rect x="0" y="0" width="800" height="44" fill="url(#aksCaptionGrad)"/>
    </g>

    <text x="18" y="26" class="svg-caption">5,45-ММ АВТОМАТ АКС-74У · СХЕМА ОСНОВНИХ ЧАСТИН</text>

    <!-- 1. Ствол, ствольна коробка, приціл, складаний приклад, пістолетна рукоятка -->
    <g class="svg-part" data-part-id="aks-receiver" tabindex="0" role="button" aria-label="1. Ствол зі ствольною коробкою, прицільним пристроєм, складаним прикладом і рукояткою">
        <path d="M 552 174 L 774 176 L 772 278 L 552 218 Z" class="part-hotspot"/>
        <path d="M 480 214 L 556 214 L 556 320 L 502 320 Z" class="part-hotspot"/>
        <line x1="668" y1="294" x2="654" y2="236" class="pin-leader"/>
    </g>

    <!-- 2. Полум'ягасник (дульний пристрій-допалювач) -->
    <g class="svg-part" data-part-id="aks-muzzle" tabindex="0" role="button" aria-label="2. Полум'ягасник (дульний пристрій-допалювач)">
        <rect x="24" y="160" width="108" height="38" rx="8" class="part-hotspot"/>
        <line x1="78" y1="252" x2="78" y2="196" class="pin-leader"/>
    </g>

    <!-- 3. Кришка ствольної коробки на шарнірі з перекидним ціликом -->
    <g class="svg-part" data-part-id="aks-cover" tabindex="0" role="button" aria-label="3. Кришка ствольної коробки з перекидним ціликом">
        <path d="M 310 120 L 408 120 L 414 136 L 538 136 L 548 154 L 310 154 Z" class="part-hotspot"/>
        <line x1="418" y1="86" x2="418" y2="136" class="pin-leader"/>
    </g>

    <!-- 4. Затворна рама з газовим поршнем -->
    <g class="svg-part" data-part-id="aks-carrier" tabindex="0" role="button" aria-label="4. Затворна рама з газовим поршнем">
        <rect x="298" y="148" width="136" height="32" rx="7" class="part-hotspot"/>
        <line x1="336" y1="86" x2="348" y2="156" class="pin-leader"/>
    </g>

    <!-- 5. Затвор -->
    <g class="svg-part" data-part-id="aks-bolt" tabindex="0" role="button" aria-label="5. Затвор з ударником і викидачем">
        <rect x="374" y="160" width="60" height="28" rx="6" class="part-hotspot"/>
    </g>

    <!-- 6. Зворотний механізм -->
    <g class="svg-part" data-part-id="aks-recoil" tabindex="0" role="button" aria-label="6. Зворотний механізм">
        <rect x="430" y="150" width="110" height="24" rx="6" class="part-hotspot"/>
        <line x1="518" y1="86" x2="488" y2="156" class="pin-leader"/>
    </g>

    <!-- 7. Газова трубка зі ствольною накладкою -->
    <g class="svg-part" data-part-id="aks-gas-tube" tabindex="0" role="button" aria-label="7. Газова трубка зі ствольною накладкою">
        <rect x="158" y="136" width="110" height="30" rx="7" class="part-hotspot"/>
        <line x1="212" y1="86" x2="212" y2="144" class="pin-leader"/>
    </g>

    <!-- 8. Ударно-спусковий механізм (УСМ) -->
    <g class="svg-part" data-part-id="aks-usm" tabindex="0" role="button" aria-label="8. Ударно-спусковий механізм">
        <path d="M 402 180 L 526 180 L 526 218 L 484 218 L 484 252 L 428 252 L 428 214 L 402 214 Z" class="part-hotspot"/>
        <line x1="454" y1="306" x2="454" y2="244" class="pin-leader"/>
    </g>

    <!-- 9. Цівка -->
    <g class="svg-part" data-part-id="aks-handguard" tabindex="0" role="button" aria-label="9. Цівка">
        <path d="M 156 168 L 304 168 L 304 216 L 156 204 Z" class="part-hotspot"/>
        <line x1="226" y1="266" x2="226" y2="204" class="pin-leader"/>
    </g>

    <!-- 10. Магазин на 30 набоїв -->
    <g class="svg-part" data-part-id="aks-mag" tabindex="0" role="button" aria-label="10. Магазин">
        <path d="M 344 210 L 408 214 L 382 328 L 346 388 L 290 352 L 328 278 Z" class="part-hotspot"/>
        <line x1="274" y1="344" x2="328" y2="316" class="pin-leader"/>
    </g>

    <!-- Інтерактивні номерні маркери 1–10 -->
    <g class="svg-pins">
        <g class="svg-pin" data-part-id="aks-receiver" transform="translate(672, 306)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">1</text>
        </g>
        <g class="svg-pin" data-part-id="aks-muzzle" transform="translate(78, 266)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">2</text>
        </g>
        <g class="svg-pin" data-part-id="aks-cover" transform="translate(418, 76)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">3</text>
        </g>
        <g class="svg-pin" data-part-id="aks-carrier" transform="translate(332, 76)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">4</text>
        </g>
        <g class="svg-pin" data-part-id="aks-bolt" transform="translate(404, 174)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">5</text>
        </g>
        <g class="svg-pin" data-part-id="aks-recoil" transform="translate(524, 76)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">6</text>
        </g>
        <g class="svg-pin" data-part-id="aks-gas-tube" transform="translate(212, 76)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">7</text>
        </g>
        <g class="svg-pin" data-part-id="aks-usm" transform="translate(454, 320)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">8</text>
        </g>
        <g class="svg-pin" data-part-id="aks-handguard" transform="translate(226, 280)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">9</text>
        </g>
        <g class="svg-pin" data-part-id="aks-mag" transform="translate(260, 352)">
            <circle r="15" class="pin-circle"/><text y="4.5" text-anchor="middle" class="pin-num">10</text>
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
