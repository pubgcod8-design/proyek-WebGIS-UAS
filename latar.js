// Latar: fajar di savana Merauke dengan rumah semut (musamus) dan rawa
document.body.insertAdjacentHTML('afterbegin', `<div id="latar" aria-hidden="true">
<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
<defs>
<linearGradient id="langit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10292b"/><stop offset=".45" stop-color="#2c5a58"/><stop offset=".72" stop-color="#e3a54b"/><stop offset="1" stop-color="#f4d58d"/></linearGradient>
<linearGradient id="air" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8b862"/><stop offset="1" stop-color="#1c3f3d"/></linearGradient>
<radialGradient id="cahaya"><stop offset="0" stop-color="#fff2c4" stop-opacity=".95"/><stop offset="1" stop-color="#fff2c4" stop-opacity="0"/></radialGradient>
<pattern id="rumput" width="36" height="70" patternUnits="userSpaceOnUse"><path d="M2 70L8 18L13 70M14 70L22 4L28 70M26 70L33 26L36 70" fill="#0d1a17"/></pattern>
</defs>
<rect width="1440" height="900" fill="url(#langit)"/>
<path d="M300 180q12-14 24 0q12-14 24 0M420 120q9-10 18 0q9-10 18 0M1180 220q10-12 20 0q10-12 20 0" fill="none" stroke="#f3ead8" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
<g id="matahari"><circle cx="700" cy="580" r="250" fill="url(#cahaya)"/><circle cx="700" cy="580" r="58" fill="#fbe7a6"/></g>
<path d="M0 600Q120 570 240 596T480 590T720 598T960 586T1200 596T1440 584V640H0Z" fill="#1d423e"/>
<rect y="610" width="1440" height="200" fill="url(#air)"/>
<path d="M600 640h300M720 668h420M520 700h240M900 720h300" stroke="#fbe7a6" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>
<g fill="#a8482a">
<path d="M880 800L902 610L914 650L930 520L946 640L962 580L992 800Z"/>
<path d="M510 800L530 700L542 730L556 676L570 732L592 800Z"/>
<path d="M1130 800L1150 690L1162 720L1176 650L1190 720L1214 800Z"/>
<path d="M1300 800L1318 730L1330 750L1342 710L1356 752L1376 800Z"/>
</g>
<path d="M930 520L946 640L962 580L992 800L936 800Z" fill="#6e2a18" opacity=".55"/>
<rect y="736" width="1440" height="70" fill="url(#rumput)"/>
<rect y="806" width="1440" height="94" fill="#0d1a17"/>
</svg></div>`);
