// 구매 버튼 아이콘. 32x32 칸에 직접 그린 SVG 조각 (config.js의 종류 이름과 같은 이름을 씀)
const ICONS={
 // 고유 자원: 성국의 신앙심은 후광이 있는 십자가, 학회의 마나는 빛나는 푸른 물방울
 faith:`<g stroke="#ffd65a" stroke-width="2" stroke-linecap="round"><path d="M16 1v3M4.500 5.500l2.500 2.500M27.500 5.500L25 8M1 15h3M28 15h3M5 26l2-2M27 26l-2-2"/></g><circle cx="16" cy="15" r="10" fill="#ffe08a55" stroke="#f2c14e" stroke-width="2"/><path d="M13.500 6h5v6H24v5h-5.500v14h-5V17H8v-5h5.500z" fill="#fffbe8" stroke="#c98f1e" stroke-width="1.200"/>`,
 mana:`<path d="M16 1q11 13 11 20a11 10.500 0 0 1-22 0Q5 14 16 1z" fill="#2f7dff"/><path d="M16 6q8 10 8 15a8 7.500 0 0 1-16 0q0-5 8-15z" fill="#5fb4ff"/><path d="M11.500 19q1-4 4-8-1 5-1 9 0 4-1.500 3.500T11.500 19z" fill="#e2f6ff"/><path d="M25 3l1 2.500L28.500 6.500 26 7.500 25 10l-1-2.500L21.500 6.500 24 5.500z" fill="#c9ecff"/>`,
 // 종자: 가죽 모자를 쓴 얼굴과 짧은 칼
 squire:`<path d="M26 4l3 3-8 12-4-3z" fill="#dfe6ee"/><path d="M15 15l8 6M19 20l-3 5" stroke="#8a5a33" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="15" r="7.500" fill="#ffd7ae"/><path d="M4 14Q4 4 12 4t8 10z" fill="#8a5a33"/><path d="M4 12h16v3H4z" fill="#4c8dff"/><path d="M5 22h14l2 8H3z" fill="#d8cdb4"/><path d="M9 22h6v8H9z" fill="#4c8dff"/><g fill="#1d2433"><circle cx="9.500" cy="18" r="1"/><circle cx="14.500" cy="18" r="1"/></g>`,
 // 기사 학교: 종탑이 있는 교사와 문 위의 방패
 school:`<path d="M2 16h20v14H2z" fill="#d5cbb5"/><path d="M0 17l5-9h14l5 9z" fill="#4c8dff"/><path d="M21 11h9v19h-9z" fill="#c3b79d"/><path d="M19.500 12l6-10 6 10z" fill="#4c8dff"/><circle cx="25.500" cy="16" r="2.500" fill="#f2c14e"/><path d="M9 30v-6q3-4 6 0v6z" fill="#5a3d2b"/><path d="M9 11h6v4q0 3-3 4-3-1-3-4z" fill="#f2c14e" stroke="#fff" stroke-width=".800"/>`,
 // 왕실기사단장: 깃털 장식을 단 금테 투구와 큰 검
 marshal:`<path d="M27 6l3 1-1 20h-3z" fill="#dfe6ee"/><path d="M23 24h9" stroke="#f2c14e" stroke-width="3" stroke-linecap="round"/><path d="M27.500 25v5" stroke="#8a5a33" stroke-width="2.500"/><path d="M9 9Q8 1 16 1q8 1 6 11-3-5-9-3z" fill="#4c8dff"/><path d="M3 29V17Q3 8 12.500 8T22 17v12l-6 2V20H9v11z" fill="#e4eaf2"/><path d="M4 15h17v4H4z" fill="#242a34"/><path d="M12.500 8v13M3 13h19" stroke="#f2c14e" stroke-width="2"/>`,
 // 보병: 칼과 방패
 inf:`<path d="M20 3h5v5L13 20l-4-4z" fill="#dfe6ee"/><path d="M6 15l8 8-2 2-3-3-4 5-3-3 5-4-3-3z" fill="#b07a45"/><path d="M15 14q6 0 8-2 2 2 7 2 0 12-7.500 16Q15 26 15 14z" fill="#4c8dff" stroke="#cfe0ff" stroke-width="1.500"/>`,
 // 쇠뇌병: 쇠뇌
 archer:`<path d="M7 25L23 9" stroke="#b07a45" stroke-width="5" stroke-linecap="round"/><path d="M9 6Q25 7 26 23" fill="none" stroke="#dfe6ee" stroke-width="3" stroke-linecap="round"/><path d="M9 6l4 13 13 4" fill="none" stroke="#aab4c3" stroke-width="1.200"/><path d="M13 19L26 6" stroke="#f2c14e" stroke-width="2"/><path d="M30 2l-2 8-6-6z" fill="#f2c14e"/>`,
 // 시골 용사: 밀짚모자와 나무 검
 hero:`<path d="M27 5l2 2-9 14-3-2z" fill="#c0935a"/><path d="M15 17l8 5M17 23l3-4" stroke="#7a5232" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="17" r="7" fill="#ffd7ae"/><path d="M6 22h12l2 8H4z" fill="#4c8dff"/><path d="M6 12Q7 3 12 3t6 9z" fill="#e8c765"/><ellipse cx="12" cy="13" rx="11" ry="3" fill="#e8c765"/><path d="M6 10h12v2H6z" fill="#e5534b"/><g fill="#1d2433"><circle cx="9.500" cy="18.500" r="1"/><circle cx="14.500" cy="18.500" r="1"/></g>`,
 // 용사 찾기: 밀짚모자와 별
 herocall:`<ellipse cx="16" cy="23" rx="15" ry="5" fill="#e8c765"/><path d="M7 22Q8 11 16 11t9 11z" fill="#e8c765"/><path d="M7 19h18v3.500H7z" fill="#e5534b"/><path d="M16 0l1.800 4 4.200.4-3.200 2.800 1 4.200L16 9.200l-3.800 2.200 1-4.200L10 4.400l4.200-.4z" fill="#ffe08a"/>`,
 // 성검 찾기: 바위에 꽂힌 푸른 검
 holysword:`<path d="M13 9h6v15h-6z" fill="#8fdcff"/><path d="M16 9v15" stroke="#e2f8ff" stroke-width="2"/><path d="M8 7h16v3.500H8z" fill="#f2c14e"/><path d="M14.500 1h3v7h-3z" fill="#8a5a33"/><circle cx="16" cy="2" r="2" fill="#f2c14e"/><path d="M3 30l4-8 6-2 7 1 6 3 3 6z" fill="#8d929d"/><path d="M4 5l3 2M28 5l-3 2M5 14l3-1M27 14l-3-1" stroke="#ffe08a" stroke-width="2" stroke-linecap="round"/>`,
 // 공병: 안전모와 망치
 sapper:`<path d="M21 9l3-1 5 20-3 1z" fill="#b07a45"/><path d="M16 5l12-3 2 7-12 3z" fill="#aab4c3"/><circle cx="11" cy="19" r="7" fill="#ffd7ae"/><path d="M3 16Q3 8 11 8t8 8z" fill="#f2a03d"/><path d="M1 15h20v3H1z" fill="#d9822b"/><path d="M4 26h14l2 5H2z" fill="#4c8dff"/><g fill="#1d2433"><circle cx="8.500" cy="21" r="1"/><circle cx="13.500" cy="21" r="1"/></g>`,
 // 장인: 두건과 보안경, 망치
 artisan:`<path d="M22 12l3-1 4 18-3 1z" fill="#b07a45"/><path d="M17 8l11-3 2 6-11 3z" fill="#dfe6ee"/><circle cx="11" cy="17" r="7.500" fill="#ffd7ae"/><path d="M3 14Q3 5 11 5t8 9z" fill="#4c8dff"/><path d="M2 12h18v3H2z" fill="#4a3021"/><g fill="#8fdcff" stroke="#4a3021" stroke-width="1.200"><circle cx="8" cy="12.500" r="2.600"/><circle cx="14" cy="12.500" r="2.600"/></g><path d="M4 24h14l2 7H2z" fill="#e8dcc0"/><path d="M7 24h8v7H7z" fill="#7a4a2a"/><g fill="#1d2433"><circle cx="8.500" cy="19" r="1"/><circle cx="13.500" cy="19" r="1"/></g>`,
 // 대장간: 화덕이 있는 돌집과 모루
 smithy:`<path d="M23 3h5v12h-5z" fill="#6d7280"/><path d="M25.500 0q3 2 0 4-3-2 0-4z" fill="#ff7a2e"/><path d="M3 14h22v15H3z" fill="#8d929d"/><path d="M0 15l6-9h16l6 9z" fill="#4c8dff"/><path d="M6 29V19h10v10z" fill="#2b2320"/><path d="M11 29q-5-4 0-9 5 5 0 9z" fill="#ff7a2e"/><path d="M11 29q-2-2 0-5 2 3 0 5z" fill="#ffe08a"/><path d="M16 21h11q3 0 5-2-1 5-6 5v3h3v3H18v-3h3v-3q-4 0-5-3z" fill="#3a4150" stroke="#aab4c3" stroke-width="1"/>`,
 // 전설의 대장장이: 불타는 머리와 수염, 달궈진 망치
 mastersmith:`<path d="M12 0q6 5 3 9 5-1 5-5 4 6 0 12H4Q0 9 6 4q0 4 3 5-1-5 3-9z" fill="#ff9d2e"/><circle cx="12" cy="16" r="7.500" fill="#e8b088"/><path d="M4 12h16v3H4z" fill="#4c8dff"/><path d="M4 18q8 3 16 0 1 9-8 13-9-4-8-13z" fill="#d9541e"/><g fill="#1d2433"><circle cx="9" cy="17" r="1.100"/><circle cx="15" cy="17" r="1.100"/></g><path d="M24 14h3v17h-3z" fill="#8a5a33"/><path d="M19 7h13v8H19z" fill="#4a5160"/><path d="M28 7h4v8h-4z" fill="#ff7a2e"/><path d="M19 7h3v8h-3z" fill="#f2c14e"/>`,
 // 장인 아이템: 금테를 두른 검, 방패, 지팡이, 활
 itemsword:`<path d="M27 2l3 3-15 17-5-5z" fill="#eef4fb" stroke="#8793a5"/><path d="M27 4L13 19" stroke="#ff8a8a" stroke-width="1.600"/><path d="M6 15l11 11-2.500 2.500-11-11z" fill="#f2c14e"/><path d="M8 21l3 3-5 6-4-4z" fill="#8a5a33"/><circle cx="10.500" cy="21.500" r="2" fill="#e5534b"/>`,
 itemshield:`<path d="M16 2q6 4 12 3 1 17-12 25Q3 22 4 5q6 1 12-3z" fill="#f2c14e"/><path d="M16 6q4 2.500 8.500 2.500Q24.500 20 16 26 7.500 20 7.500 8.500 12 8.500 16 6z" fill="#7d93b8"/><path d="M14 10h4v4h4v4h-4v5h-4v-5h-4v-4h4z" fill="#8df09a"/>`,
 itemstaff:`<path d="M20 12L6 30" stroke="#8a5a33" stroke-width="3.500" stroke-linecap="round"/><path d="M15 12q-1-9 7-11 9 1 8 10-3 6-9 5" fill="none" stroke="#f2c14e" stroke-width="3" stroke-linecap="round"/><circle cx="22" cy="9" r="4.500" fill="#5fd4ff"/><circle cx="20.500" cy="7.500" r="1.500" fill="#fff"/><path d="M5 4v6M2 7h6M28 21v6M25 24h6" stroke="#8fe3ff" stroke-width="1.800" stroke-linecap="round"/>`,
 itembow:`<path d="M8 3Q28 5 29 25" fill="none" stroke="#b07a45" stroke-width="4" stroke-linecap="round"/><path d="M14 5q9 4 13 13" fill="none" stroke="#f2c14e" stroke-width="2.500"/><path d="M8 3l21 22" stroke="#dfe6ee" stroke-width="1.200"/><path d="M4 28L24 8" stroke="#8a5a33" stroke-width="2.200"/><path d="M28 4l-2 8-6-6z" fill="#ff8a5a"/><path d="M4 28l1-6 5 5z" fill="#e5534b"/>`,
 // 일당백: 여러 자루의 창 앞에 홀로 선 검
 solo:`<circle cx="16" cy="17" r="13" fill="#ff7a2e44" stroke="#ffb36b" stroke-width="2"/><path d="M4 4l6 8M28 4l-6 8M2 14l7 3M30 14l-7 3" stroke="#aab4c3" stroke-width="2.500" stroke-linecap="round"/><path d="M13.500 20V6L16 2l2.500 4v14z" fill="#dfe6ee"/><path d="M9.500 20h13v3h-13z" fill="#f2c14e"/><path d="M14.500 23h3v6h-3z" fill="#8a5a33"/>`,
 // 휠윈드: 검을 휘감고 도는 바람
 whirl:`<path d="M27 9A13 13 0 1 0 29 18" fill="none" stroke="#ffd27a" stroke-width="3" stroke-linecap="round"/><path d="M30 3l-1 9-8-4z" fill="#ffd27a"/><path d="M22 12a7.500 7.500 0 1 0 1.500 6" fill="none" stroke="#dfe6ee" stroke-width="2" stroke-linecap="round"/><path d="M9 21L21 9l4-2-2 4-12 12z" fill="#f4f8ff" stroke="#8793a5"/><path d="M7 18l7 7-2 1.500-6.500-6.500z" fill="#f2c14e"/><path d="M8 22l2 2-4 4-2-2z" fill="#8a5a33"/>`,
 // 기사: 깃털 달린 투구
 knight:`<path d="M15 8Q16 1 27 3q-1 6-8 7z" fill="#e5534b"/><path d="M6 28V17Q6 7 16 7t10 10v11l-7 2V20h-6v10z" fill="#c3cddb"/><path d="M8 16h16v4H8z" fill="#242a34"/><path d="M16 8v12" stroke="#8793a5" stroke-width="2"/>`,
 // 투석기: 바퀴 달린 받침, 팔, 돌
 catapult:`<path d="M4 23h24" stroke="#b07a45" stroke-width="4" stroke-linecap="round"/><path d="M13 22l5-10 5 10" fill="none" stroke="#8a5c32" stroke-width="3"/><path d="M25 19L9 8" stroke="#d29a5e" stroke-width="3" stroke-linecap="round"/><circle cx="8" cy="6" r="4.500" fill="#aab4c3"/><g fill="#2b323e" stroke="#d29a5e" stroke-width="2"><circle cx="8" cy="26" r="3.500"/><circle cx="24" cy="26" r="3.500"/></g>`,
 // 지휘관: 깃발과 군도
 commander:`<path d="M7 3v27" stroke="#b07a45" stroke-width="2.500" stroke-linecap="round"/><path d="M8 4q6-3 11 0t10 0v12q-5 3-10 0T8 16z" fill="#4c8dff"/><path d="M18 5l1.500 3.200 3.500.4-2.600 2.300.8 3.500-3.200-1.800-3.200 1.800.8-3.500L13 8.600l3.500-.4z" fill="#f2c14e"/><path d="M14 29L29 19" stroke="#dfe6ee" stroke-width="2.500" stroke-linecap="round"/><path d="M15 24l4 6" stroke="#f2c14e" stroke-width="2.500" stroke-linecap="round"/>`,
 // 국왕: 왕관
 king:`<path d="M4 9l6 7 6-11 6 11 6-7-3 16H7z" fill="#f2c14e"/><path d="M7 25h18v4H7z" fill="#d79b2a"/><g fill="#e5534b"><circle cx="4" cy="8" r="2"/><circle cx="16" cy="4.500" r="2"/><circle cx="28" cy="8" r="2"/><circle cx="16" cy="20" r="2.500"/></g>`,
 // 쇠뇌탑: 성탑과 화살
 tower:`<path d="M6 4h5v3h3V4h4v3h3V4h5v9h-3l2 17H7l2-17H6z" fill="#9aa7b8"/><path d="M6 11h20v2H6z" fill="#6d7a8c"/><path d="M16 27V18" stroke="#f2c14e" stroke-width="2.500"/><path d="M16 14l4 6h-8z" fill="#f2c14e"/>`,
 // 대포: 바퀴 달린 포신과 날아가는 포탄
 cannon:`<path d="M3 29h22" stroke="#8a5c32" stroke-width="3" stroke-linecap="round"/><path d="M4 17L20 6l6 8-16 11q-5 1-7-2t1-6z" fill="#7f8b9d"/><path d="M19 4l3-2 7 10-3 2z" fill="#aab4c3"/><circle cx="12" cy="23" r="6" fill="#b07a45" stroke="#6f4824" stroke-width="2"/><circle cx="12" cy="23" r="1.800" fill="#f2c14e"/><circle cx="28" cy="4" r="3" fill="#ff9d2e"/>`,
 // 화염방사탑: 불을 얹은 탑
 flame:`<path d="M8 17h16l2 13H6z" fill="#9aa7b8"/><path d="M5 15h22v4H5z" fill="#6d7a8c"/><path d="M16 1q8 6 7 11 0 4-7 4t-7-4q0-3 3-5 1 2 2 2 2-3 2-8z" fill="#ff7a2e"/><path d="M16 8q4 3 3 6-1 2-3 2t-3-2q0-3 3-6z" fill="#ffd65a"/>`,
 // 보급고: 나무 상자와 금화
 supply:`<path d="M3 11h21v18H3z" fill="#b07a45"/><path d="M3 11h21v4H3zM3 25h21v4H3z" fill="#8a5c32"/><path d="M5 25l17-10" stroke="#8a5c32" stroke-width="3"/><circle cx="23" cy="9" r="7" fill="#f2c14e" stroke="#b57f1c" stroke-width="1.500"/><path d="M23 5.500v7" stroke="#b57f1c" stroke-width="2.500"/>`,
 // 공병대 기지: 천막과 망치
 engineer:`<path d="M11 10L1 29h22z" fill="#4c8dff"/><path d="M11 17l-5 12h10z" fill="#242a34"/><path d="M20 12l7 16" stroke="#b07a45" stroke-width="3" stroke-linecap="round"/><path d="M13 9l11-5 3 6-11 5z" fill="#dfe6ee"/>`,
 // 목책: 뾰족한 통나무
 wall:`<g fill="#b07a45"><path d="M2 9l4-6 4 6v20H2zM12 9l4-6 4 6v20h-8zM22 9l4-6 4 6v20h-8z"/></g><path d="M1 13h30v3H1zM1 22h30v3H1z" fill="#6f4824"/>`,
 // 성벽: 돌벽
 rampart:`<path d="M2 6h6v4h5V6h6v4h5V6h6v23H2z" fill="#aeb6c2"/><path d="M2 14h28M2 21.500h28M10 14v7.500M21 14v7.500M6 21.500V29M16 21.500V29M26 21.500V29" stroke="#6d7a8c" stroke-width="1.800"/>`,
 // 화염구: 꼬리를 끌며 떨어지는 불덩이
 fire:`<path d="M30 2L21 23 9 11z" fill="#e5534b"/><path d="M24 3l-4 17-9-7zM29 9L20 23l-5-5z" fill="#ff7a2e"/><circle cx="12" cy="20" r="9.500" fill="#ff7a2e"/><circle cx="11" cy="21" r="5.500" fill="#ffd65a"/>`,
 // 총동원령: 깃발을 단 나팔. 왕실 보병: 깃이 달린 금테 투구
 muster:`<path d="M3 14l17-7v18L3 18z" fill="#f2c14e"/><path d="M20 5q9 2 9 11t-9 11z" fill="#ffe08a" stroke="#c98a2b" stroke-width="1.500"/><path d="M8 18h9v10l-4.500-3L8 28z" fill="#4c8dff" stroke="#cfe0ff" stroke-width="1"/><circle cx="3" cy="16" r="2.500" fill="#c98a2b"/>`,
 royal:`<path d="M14 2h5q5 2 5 9H14z" fill="#4c8dff"/><path d="M5 20Q5 8 16 8t11 12v8h-7v-8h-8v8H5z" fill="#dfe6ee"/><path d="M4 16h24v4H4z" fill="#f2c14e"/><path d="M12 20h8v7q-4 3-8 0z" fill="#ffd7ae"/><g fill="#1d2433"><circle cx="14" cy="23" r="1"/><circle cx="18" cy="23" r="1"/></g>`,
 // 전속력 돌파: 앞으로 향한 화살표
 stand:`<path d="M9 3v26" stroke="#8a5a33" stroke-width="3" stroke-linecap="round"/><path d="M10 4h17l-5 5.500 5 5.500H10z" fill="#ffd27a"/><path d="M3 29h26" stroke="#ffd27a" stroke-width="3" stroke-linecap="round"/><path d="M18 19h10v4q0 4-5 6-5-2-5-6z" fill="#5f73b8" stroke="#e8ecf2" stroke-width="1.500"/>`,
 advance:`<path d="M4 29L20 13" stroke="#8a5a33" stroke-width="3" stroke-linecap="round"/><path d="M13 4h15v15l-5-5-8 8-5-5 8-8z" fill="#a8ffb0"/><path d="M16 29l12-1M21 24l8-1" stroke="#4fdc6a" stroke-width="2.500" stroke-linecap="round"/>`,
 rush:`<path d="M10 5h6l9 11-9 11h-6l8-11z" fill="#4fdc6a"/><path d="M18 5h5l8 11-8 11h-5l8-11z" fill="#a8ffb0"/><path d="M2 10h7M1 16h11M2 22h7" stroke="#dfe6ee" stroke-width="2.500" stroke-linecap="round"/>`,
 // 방진 전개: 나란히 세운 방패
 hold:`<g stroke="#e8ecf2" stroke-width="1.500"><path d="M1.500 9h11v8q0 7-5.500 10-5.500-3-5.500-10zM19.500 9h11v8q0 7-5.500 10-5.500-3-5.500-10z" fill="#5f73b8"/><path d="M9 5h14v11q0 9-7 13-7-4-7-13z" fill="#8ea6f0"/></g><path d="M16 9v14M12 14h8" stroke="#fff" stroke-width="2.500"/>`,
 // 성전 경비: 금빛 무늬가 있는 큰 흰 방패
 templar:`<path d="M27 4v24" stroke="#b07a45" stroke-width="3" stroke-linecap="round"/><circle cx="27" cy="6" r="4" fill="#aab4c3"/><path d="M3 4h20v14q0 8-10 12Q3 26 3 18z" fill="#f3efe2" stroke="#4c8dff" stroke-width="2.500"/><path d="M13 8v17M7 14h12" stroke="#f2c14e" stroke-width="3"/>`,
 // 사제: 해 모양 지팡이와 회복 표시
 priest:`<path d="M10 14L6 30" stroke="#b07a45" stroke-width="3" stroke-linecap="round"/><path d="M12 0v18M3 9h18M5.500 2.500l13 13M18.500 2.500l-13 13" stroke="#f2c14e" stroke-width="2"/><circle cx="12" cy="9" r="5.500" fill="#fff3b0" stroke="#f2c14e" stroke-width="2"/><path d="M21 18h4v4h4v4h-4v4h-4v-4h-4v-4h4z" fill="#6fdc86"/>`,
 // 광신도: 심지에 불이 붙은 검은 폭탄
 zealot:`<path d="M20 10q1-6 6-5" fill="none" stroke="#d8b07a" stroke-width="2.500" stroke-linecap="round"/><path d="M27 0l1 3 3.500-.5L29 5l2 3-3.500-.5L26 11l-1-3.500-3.500-.5L24 5l-1.500-3 3 .5z" fill="#ffb03a"/><circle cx="14" cy="19" r="11" fill="#14171e" stroke="#8793a5" stroke-width="1.500"/><path d="M17 7l7 5-2.500 3.500-7-5z" fill="#4a5160" stroke="#8793a5" stroke-width="1"/><path d="M7 18q1-5 5-6" fill="none" stroke="#e8ecf2" stroke-width="2.500" stroke-linecap="round"/>`,
 // 성기사: 날개 달린 망치
 paladin:`<path d="M16 12v18" stroke="#b07a45" stroke-width="3.500" stroke-linecap="round"/><path d="M8 14Q0 12 1 2q3 5 8 5zM24 14q8-2 7-12-3 5-8 5z" fill="#f3efe2"/><path d="M7 4h18v11H7z" fill="#c3cddb"/><path d="M13.500 4h5v11h-5z" fill="#f2c14e"/>`,
 // 사령술사: 두건 속의 빛나는 눈
 necro:`<path d="M16 1Q28 7 27 21l3 10H2l3-10Q4 7 16 1z" fill="#6a55a8"/><path d="M16 8q7 4 7 11 0 7-7 8-7-1-7-8 0-7 7-11z" fill="#1d1830"/><g fill="#c9a8ff"><circle cx="12.500" cy="18" r="2"/><circle cx="19.500" cy="18" r="2"/></g>`,
 // 결계석: 받침 위의 수정
 wardstone:`<path d="M5 26h22v4H5z" fill="#9aa7b8"/><path d="M16 1l7 10-7 14-7-14z" fill="#7cc4f0"/><path d="M16 1v24l-7-14z" fill="#bfeaff"/><path d="M4 6v15M28 6v15" stroke="#f2c14e" stroke-width="2.500" stroke-linecap="round"/>`,
 // 수호상: 몽둥이를 든 석상
 statue:`<path d="M5 26h20v4H5z" fill="#6d7a8c"/><path d="M8 12h14v14h-5v-5h-4v5H8z" fill="#b4b8c0"/><circle cx="15" cy="7" r="4.500" fill="#b4b8c0"/><path d="M20 13l5 3" stroke="#b4b8c0" stroke-width="4" stroke-linecap="round"/><path d="M24 19l3-15" stroke="#b07a45" stroke-width="5" stroke-linecap="round"/><path d="M8 16h14v2H8z" fill="#f2c14e"/>`,
 // 기도실: 십자가가 있는 작은 예배당
 prayer:`<path d="M6 16h20v14H6z" fill="#f3efe2"/><path d="M3 17L16 7l13 10z" fill="#4c8dff"/><path d="M16 0v9M12.500 3.500h7" stroke="#f2c14e" stroke-width="2.500"/><path d="M12.500 30v-6q3.500-5 7 0v6z" fill="#8a5a33"/><circle cx="9.500" cy="22" r="1.800" fill="#ffb03a"/><circle cx="22.500" cy="22" r="1.800" fill="#ffb03a"/>`,
 // 공양 제단: 붉은 천을 덮은 제단 위의 단검
 altar:`<path d="M2 26h28v5H2z" fill="#6d7280"/><path d="M6 17h20v9H6z" fill="#3a3440"/><path d="M4 14h24v4H4z" fill="#8d929d"/><path d="M12 14h8v11l-4-3-4 3z" fill="#4c8dff"/><path d="M14.500 5h3v6l-1.500 3-1.500-3z" fill="#dfe6ee"/><path d="M12 5h8" stroke="#f2c14e" stroke-width="2"/><path d="M16 4V0" stroke="#8a5a33" stroke-width="2.500"/><path d="M5 6q3 4 0 7-3-3 0-7zM27 6q3 4 0 7-3-3 0-7z" fill="#ff7a2e"/>`,
 // 대천사: 흰 날개 사이의 빛나는 검과 고리
 seraph:`<path d="M13 16Q9 3 0 3q0 5 3 8-1 4 3 6 0 5 7 5zM19 16Q23 3 32 3q0 5-3 8 1 4-3 6 0 5-7 5z" fill="#f7f3e6"/><path d="M14 8h4v17l-2 5-2-5z" fill="#fff3b0" stroke="#f2c14e" stroke-width="1"/><path d="M10 11h12" stroke="#f2c14e" stroke-width="3" stroke-linecap="round"/><ellipse cx="16" cy="3" rx="7" ry="2.200" fill="none" stroke="#f2c14e" stroke-width="2"/><path d="M14 20h4v3h-4z" fill="#4c8dff"/>`,
 // 타천사: 검은 날개와 뿔, 붉은 눈
 fallen:`<path d="M12 17Q9 4 0 4l3 6-2 1 4 5-2 2 8 5zM20 17Q23 4 32 4l-3 6 2 1-4 5 2 2-8 5z" fill="#4a3f55" stroke="#a02438" stroke-width="1"/><path d="M10 9Q6 5 8 0q2 5 5 6zM22 9q4-4 2-9-2 5-5 6z" fill="#c23a40"/><circle cx="16" cy="12" r="7" fill="#2a2030"/><path d="M11 11l4 2-3 1.500zM21 11l-4 2 3 1.500z" fill="#ff5a3a"/><path d="M9 31q0-11 7-11t7 11z" fill="#2c2733"/><path d="M16 21q4 5 1 10h-3q-2-5 2-10z" fill="#ff7a2e"/>`,
 // 강림 의식: 마법진 위로 내려오는 빛
 ritual:`<path d="M11 0h10l4 25H7z" fill="#fff3b0" opacity=".55"/><ellipse cx="16" cy="25" rx="14" ry="6" fill="#a0243855" stroke="#ff6b6b" stroke-width="2"/><path d="M16 19.500l8 7.500H8z" fill="none" stroke="#f2c14e" stroke-width="1.500"/><path d="M15 12Q11 5 5 6q1 7 10 9z" fill="#fff"/><path d="M17 12q4-7 10-6-1 7-10 9z" fill="#4a3f55" stroke="#c9a8ff" stroke-width=".800"/><circle cx="16" cy="11" r="3" fill="#f2c14e"/>`,
 // 축복 : 치유 — 두 손 위의 초록 십자
 heal:`<path d="M12.500 1h7v6.500H26v7h-6.500V21h-7v-6.500H6v-7h6.500z" fill="#6fdc86" stroke="#e2ffe8" stroke-width="1.500"/><path d="M1 19q3-1 6 4l7 3v5H8q-6-4-7-12zM31 19q-3-1-6 4l-7 3v5h6q6-4 7-12z" fill="#ffd7ae"/>`,
 // 축복 : 회복 — 초록 십자가 붙은, 다시 차오르는 심장
 recover:`<path d="M16 29Q3 20 3 11q0-7 7-7 4 0 6 4 2-4 6-4 7 0 7 7 0 9-13 18z" fill="#4a5568"/><path d="M4.500 16h23Q25 22.500 16 29 7 22.500 4.500 16z" fill="#e5534b"/><path d="M13 7h6v5h5v6h-5v5h-6v-5H8v-6h5z" fill="#6fdc86" stroke="#e2ffe8" stroke-width="1.500"/>`,
 // 축복 : 성불 — 무덤에서 빛을 따라 올라가는 영혼
 ascend:`<path d="M8 0h16l4 26H4z" fill="#fff3b0" opacity=".45"/><path d="M4 25q12-6 24 0v6H4z" fill="#6b4f38"/><path d="M16 4q6 0 6 7v11l-3-2-3 3-3-3-3 2V11q0-7 6-7z" fill="#eaf4ff"/><g fill="#3f5f96"><circle cx="13.500" cy="11" r="1.300"/><circle cx="18.500" cy="11" r="1.300"/></g><ellipse cx="16" cy="2" rx="5" ry="1.500" fill="none" stroke="#f2c14e" stroke-width="1.500"/>`,
 // 축복 : 성역 — 빛나는 원 안의 십자가
 sanctum:`<ellipse cx="16" cy="24" rx="15" ry="7" fill="#ffe08a" fill-opacity=".4" stroke="#f2c14e" stroke-width="2"/><path d="M16 3v21M10 9h12" stroke="#fff3b0" stroke-width="4"/><path d="M4 8v11M28 8v11" stroke="#f2c14e" stroke-width="2" stroke-linecap="round"/><path d="M16 17l4 7-4 3-4-3z" fill="#f2c14e"/>`,
 // 저주 : 노쇠 — 모래가 다 떨어진 모래시계
 wither:`<path d="M6 2h20M6 30h20" stroke="#b48cff" stroke-width="3.500" stroke-linecap="round"/><path d="M8 4h16q0 8-6 12 6 4 6 12H8q0-8 6-12-6-4-6-12z" fill="#3b2f55" stroke="#c9a8ff" stroke-width="1.800"/><path d="M10 28q1-6 6-7 5 1 6 7z" fill="#c58bff"/><path d="M16 14v7" stroke="#c58bff" stroke-width="1.500"/>`,
 // 저주 : 부패 — 금이 가고 이끼가 낀 탑
 rot:`<path d="M7 5h5v3h2V5h4v3h2V5h5v8h-2l2 17H7l2-17H7z" fill="#7f8b7a"/><path d="M17 8l-4 7 5 4-4 11" fill="none" stroke="#1d2433" stroke-width="2"/><path d="M7 11q4 5 6 2t5 1 7-3v5q-3 5-5 1t-5 3-6-2q-2 0-2-7z" fill="#a8c04a" opacity=".85"/><circle cx="4" cy="24" r="2" fill="#a8c04a"/><circle cx="28" cy="20" r="2" fill="#a8c04a"/>`,
 // 저주 : 희생 — 심장을 찌르는 단검
 sacrifice:`<path d="M16 30Q3 21 3 13q0-6 6-6 5 0 7 4 2-4 7-4 6 0 6 6 0 8-13 17z" fill="#a02438"/><path d="M14 9h4v11l-2 4-2-4z" fill="#dfe6ee"/><path d="M10 9h12" stroke="#f2c14e" stroke-width="2.800" stroke-linecap="round"/><path d="M16 8V1" stroke="#8a5a33" stroke-width="3" stroke-linecap="round"/>`,
 // 기적 '만물 창조': 빛 속에서 돋아나는 새싹
 genesis:`<g stroke="#f2c14e" stroke-width="2" stroke-linecap="round"><path d="M16 0v4M4 4l3 3M28 4l-3 3M0 15h4M28 15h4"/></g><circle cx="16" cy="15" r="10" fill="#fff3b0"/><path d="M16 26V13" stroke="#4a9a55" stroke-width="2.500"/><path d="M16 17Q8 17 8 9q8 0 8 8zM16 14q0-7 8-7 0 7-8 7z" fill="#4fdc6a"/><path d="M4 27q12-6 24 0v4H4z" fill="#8a5a33"/>`,
 // 기적 '부활': 열린 무덤에서 날개를 펴고 일어남
 revive:`<path d="M13 14Q7 4 0 6q1 9 13 13zM19 14q6-10 13-8-1 9-13 13z" fill="#fff3b0"/><circle cx="16" cy="8" r="4.500" fill="#ffd7ae"/><path d="M10 25q0-12 6-12t6 12z" fill="#f3efe2"/><ellipse cx="16" cy="1.800" rx="5" ry="1.500" fill="none" stroke="#f2c14e" stroke-width="1.600"/><path d="M2 25h28v6H2z" fill="#8793a5"/><path d="M2 25h28v2H2z" fill="#aab4c3"/>`,
 // 이단심문관: 챙 넓은 모자를 쓴 얼굴과 달아오른 십자 낙인
 inquisitor:`<path d="M4 31q0-11 10-11t10 11z" fill="#8e1f2a"/><path d="M11 21h6l-3 7z" fill="#f3efe2"/><circle cx="14" cy="15" r="6.500" fill="#ffd7ae"/><g fill="#1d2433"><circle cx="11.500" cy="16" r="1.100"/><circle cx="16.500" cy="16" r="1.100"/></g><ellipse cx="14" cy="11.500" rx="13" ry="3" fill="#4a3a55"/><path d="M8 11l1.500-9h9L20 11z" fill="#4a3a55"/><path d="M8 8.500h12V11H8z" fill="#4c8dff"/><path d="M28 31V12" stroke="#8793a5" stroke-width="2.500"/><path d="M28 5v11M24 9h8" stroke="#ff7a2e" stroke-width="3.500"/>`,
 // 칙령 '언덕의 왕': 언덕 꼭대기에 놓인 왕관과 깃발
 hillking:`<path d="M0 31Q7 17 16 17t16 14z" fill="#5f8a4e"/><path d="M6 31q5-9 10-9t10 9z" fill="#7fb35a"/><path d="M16 19V9" stroke="#b07a45" stroke-width="2.500"/><path d="M6 13L4 3l6 4 6-6 6 6 6-4-2 10z" fill="#f2c14e" stroke="#b57f1c" stroke-width="1.200"/><circle cx="16" cy="9.500" r="1.800" fill="#e5534b"/><circle cx="10" cy="10" r="1.200" fill="#4c8dff"/><circle cx="22" cy="10" r="1.200" fill="#4c8dff"/>`,
 // 맹세: 헌신(감싼 심장), 정의(저울), 자비(비둘기), 절제(묶은 금화 자루), 공양(촛불), 금지(금이 간 책)
 devotion:`<path d="M16 21Q6 15 6 8q0-5 5-5 3 0 5 3 2-3 5-3 5 0 5 5 0 7-10 13z" fill="#e5534b"/><path d="M1 17q3-1 6 4l8 3v6H9q-7-4-8-13zM31 17q-3-1-6 4l-8 3v6h6q7-4 8-13z" fill="#ffd7ae"/>`,
 justice:`<path d="M16 3v25M9 29h14M4 8h24" stroke="#f2c14e" stroke-width="2.800" stroke-linecap="round"/><path d="M6 8L1 20h10zM26 8l-5 12h10z" fill="none" stroke="#dfe6ee" stroke-width="1.500"/><path d="M1 20h10q-1 5-5 5t-5-5zM21 20h10q-1 5-5 5t-5-5z" fill="#dfe6ee"/>`,
 mercy:`<path d="M13 18Q8 7 14 1q8 5 8 15z" fill="#d6e6fb"/><path d="M2 15q6-1 9 2 6-4 12-2 1-5 5-4 2 1 3 4l-4 1q0 11-11 11-6 0-8-5-5 0-6-7z" fill="#fff"/><circle cx="26.500" cy="13.500" r="1" fill="#1d2433"/><path d="M27 17q3 3 1 8M28 20l3-1M28 23l3 1" fill="none" stroke="#4fdc6a" stroke-width="1.800"/>`,
 temperance:`<path d="M11 10h10q9 8 7 17-12 5-24 0-2-9 7-17z" fill="#c79a62"/><path d="M10 3q6 4 12 0l-2 7h-8z" fill="#b07a45"/><path d="M9 10h14" stroke="#4c8dff" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="20" r="5" fill="#f2c14e" stroke="#b57f1c" stroke-width="1.500"/>`,
 offering:`<path d="M3 26h26v4H3z" fill="#8a5a33"/><path d="M13 12h6v14h-6z" fill="#fff3b0"/><path d="M5 17h5v9H5zM22 17h5v9h-5z" fill="#f3efe2"/><g fill="#ff9d2e"><path d="M16 1q5 6 0 10-5-4 0-10zM7.500 8q3 4 0 8-3-4 0-8zM24.500 8q3 4 0 8-3-4 0-8z"/></g>`,
 // 선교: 언덕 위에 꽂은 십자가 깃발
 mission:`<path d="M1 31q6-9 15-9t15 9z" fill="#5f8a4e"/><path d="M9 27V2" stroke="#b07a45" stroke-width="3" stroke-linecap="round"/><path d="M10.500 3H29l-4 6.500L29 16H10.500z" fill="#fff3b0"/><path d="M17.500 5v9M13.500 8.500h8" stroke="#c98a2b" stroke-width="2.400"/>`,
 forbidden:`<path d="M5 3h20q3 0 3 3v23H8q-3 0-3-3z" fill="#3b1f33" stroke="#a02438" stroke-width="2"/><path d="M8 25h20" stroke="#ece7d8" stroke-width="2.500"/><path d="M16.500 6l7 12h-14z" fill="none" stroke="#ff6b6b" stroke-width="2"/><circle cx="16.500" cy="14" r="2" fill="#ff6b6b"/>`,
 // 저주 : 되살리기 — 무덤 위의 해골
 banish:`<path d="M16 0l3 8 8-4-4 8 9 4-9 4 4 8-8-4-3 8-3-8-8 4 4-8-9-4 9-4-4-8 8 4z" fill="#ffe08a"/><circle cx="16" cy="16" r="7.500" fill="#fffbe8"/><path d="M14.500 10h3v4h4v3h-4v6h-3v-6h-4v-3h4z" fill="#c98a2b"/>`,
 nullify:`<circle cx="16" cy="16" r="12" fill="#5f7198" stroke="#e4ecff" stroke-width="3"/><path d="M16 7l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="#b48cff"/><path d="M7 7l18 18" stroke="#ff6b6b" stroke-width="3.500" stroke-linecap="round"/>`,
 raise:`<path d="M2 25q14-7 28 0v5H2z" fill="#6b4f38"/><path d="M16 2q9 0 9 9 0 4-3 6v4H10v-4q-3-2-3-6 0-9 9-9z" fill="#ece7d8"/><g fill="#5a3f96"><circle cx="12.500" cy="11" r="2.500"/><circle cx="19.500" cy="11" r="2.500"/></g><path d="M13.500 17.500V21M16 17.500V21M18.500 17.500V21" stroke="#5a3f96" stroke-width="1.200"/>`,
 // 계시몽: 초승달과 별
 dream:`<path d="M20 3A13 13 0 1 0 29 22 11 11 0 0 1 20 3z" fill="#8fb4ff"/><path d="M25 3l1.500 3.500L30 8l-3.500 1.500L25 13l-1.500-3.500L20 8l3.500-1.500z" fill="#fff3b0"/><path d="M9 13h6l-6 7h6" fill="none" stroke="#24407d" stroke-width="2"/>`,
 // 정화: 빛나는 물방울
 purge:`<path d="M16 2q9 11 9 18a9 9 0 0 1-18 0Q7 13 16 2z" fill="#d9f3ff" stroke="#7cc4f0" stroke-width="1.500"/><path d="M16 11l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#f2c14e"/><path d="M3 6v6M0 9h6M28 3v6M25 6h6" stroke="#fff3b0" stroke-width="1.800"/>`,
 // 혼혈 천사: 흰 날개와 어두운 날개, 머리 위의 고리
 angel:`<path d="M13 15Q8 5 1 6q0 5 2 8 0 4 3 6 1 4 8 4z" fill="#f3efe2"/><path d="M19 15q5-10 12-9 0 5-2 8 0 4-3 6-1 4-8 4z" fill="#8672c4"/><path d="M12 17h8l3 13H9z" fill="#f3efe2"/><path d="M11 22h10v2.500H11z" fill="#4c8dff"/><circle cx="16" cy="12" r="5.500" fill="#ffd7ae"/><path d="M10.500 12Q11 6 16 6t5.500 6q-5-3-11 0z" fill="#e8c765"/><ellipse cx="16" cy="3" rx="6" ry="2" fill="none" stroke="#f2c14e" stroke-width="1.800"/>`,
 // 보호: 빛나는 막에 싸인 사람
 shield:`<circle cx="16" cy="16" r="14" fill="#7cc4f0" fill-opacity=".35" stroke="#bfeaff" stroke-width="2.500"/><circle cx="16" cy="11" r="4.500" fill="#f3efe2"/><path d="M8 25q0-8 8-8t8 8q-8 4-16 0z" fill="#f3efe2"/><path d="M6 13q2-6 7-8" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>`,
 // 기적 '불멸': 빛줄기 속의 심장
 undying:`<path d="M16 0v32M0 16h32M5 5l22 22M27 5L5 27" stroke="#f2c14e" stroke-width="2.500"/><path d="M16 27Q5 20 5 13q0-6 5.500-6Q14 7 16 10q2-3 5.500-3Q27 7 27 13q0 7-11 14z" fill="#e5534b" stroke="#fff3b0" stroke-width="2"/><path d="M16 12v9M12 15.500h8" stroke="#fff3b0" stroke-width="2.800"/>`,
 // 장창 방패병: 성탑 무늬 방패와 긴 창
 pike:`<path d="M27 31V8" stroke="#b07a45" stroke-width="3" stroke-linecap="round"/><path d="M27 0l4 7-4 5-4-5z" fill="#dfe6ee"/><path d="M3 6q9-3 18 0v12q0 8-9 12-9-4-9-12z" fill="#4c8dff" stroke="#aab4c3" stroke-width="2"/><path d="M7 22V12h2v-2h2v2h2v-2h2v2h2v10z" fill="#f2c14e"/>`,
 // 화승총병: 긴 총과 불꽃
 musket:`<path d="M2 26l6-8 6 1-7 10z" fill="#8a5c3c"/><path d="M7 19L25 7l2 3L11 22z" fill="#8a5c3c"/><path d="M11 15L25 5l2 3-14 10z" fill="#aab4c3"/><path d="M15 18l2 5" stroke="#f2c14e" stroke-width="2.500"/><path d="M25 1l2 3 5-1-3 4 2 4-5-1-3-5z" fill="#ff9d2e"/><path d="M4 11Q3 5 9 4q7-1 8 3-6-1-13 4z" fill="#e5534b"/>`,
 // 갈고리 선원: 밧줄에 달린 갈고리
 sailor:`<path d="M3 30Q14 28 10 20T18 12" fill="none" stroke="#d9b981" stroke-width="3.500" stroke-linecap="round"/><path d="M18 13l3-6" stroke="#8793a5" stroke-width="3.500" stroke-linecap="round"/><path d="M21 7Q31 8 29 18q-3 7-10 3" fill="none" stroke="#dfe6ee" stroke-width="4" stroke-linecap="round"/><path d="M22 17l-6 3 5 5z" fill="#dfe6ee"/><circle cx="21" cy="5" r="3" fill="none" stroke="#4c8dff" stroke-width="2"/>`,
 // 결투가: 깃털 모자와 가는 칼
 duelist:`<path d="M5 30L29 9" stroke="#eef2f5" stroke-width="2.500" stroke-linecap="round"/><path d="M5 22q7 0 8 8" fill="none" stroke="#f2c14e" stroke-width="3"/><path d="M1 15q3-3 7-2Q9 5 15 5t7 7q4-1 7 1-13 7-28 2z" fill="#56607a"/><path d="M8 11q7 3 14 0v2q-7 3-14 1z" fill="#4c8dff"/><path d="M9 10Q6 1 0 3q1 7 9 7z" fill="#e5534b"/>`,
 // 이동 포병: 큰 바퀴가 달린 놋쇠 대포
 fieldgun:`<path d="M2 28l12-9" stroke="#b07a45" stroke-width="4" stroke-linecap="round"/><path d="M7 14L26 6l4 7-19 9q-5-2-4-8z" fill="#d9a63a"/><path d="M24 5l3-1 5 9-3 2z" fill="#f2c14e"/><circle cx="16" cy="22" r="8" fill="#8a5c3c" stroke="#e0c79a" stroke-width="2"/><path d="M16 15v14M9 22h14" stroke="#e0c79a" stroke-width="2"/><circle cx="16" cy="22" r="2" fill="#4c8dff"/>`,
 // 열기구 폭격병: 줄무늬 기구와 떨어지는 폭탄
 balloon:`<path d="M16 1q10 0 10 10 0 6-7 9h-6q-7-3-7-9Q6 1 16 1z" fill="#f3ecdd"/><path d="M16 1q5 1 5 10 0 6-3 9h-4q-3-3-3-9 0-9 5-10z" fill="#4c8dff"/><path d="M12 20l1 4M20 20l-1 4" stroke="#aab4c3" stroke-width="1.200"/><path d="M11 23h10l-1 5h-8z" fill="#b07a45"/><circle cx="26" cy="27" r="4" fill="#14171e" stroke="#8793a5" stroke-width="1.200"/><path d="M28 23l2-3" stroke="#ffb03a" stroke-width="2"/>`,
 // 대제독: 이각모와 닻
 admiral:`<path d="M2 13Q5 3 16 1q11 2 14 12-14-6-28 0z" fill="#56607a"/><path d="M2 13q14-6 28 0v3q-14-6-28 0z" fill="#f2c14e"/><circle cx="16" cy="6" r="2.500" fill="#e5534b"/><path d="M16 17v12M11 19h10" stroke="#dfe6ee" stroke-width="2.800" stroke-linecap="round"/><path d="M7 23q1 7 9 7t9-7" fill="none" stroke="#dfe6ee" stroke-width="2.800" stroke-linecap="round"/>`,
 // 사격 망루: 지붕 아래로 나온 총 두 자루
 watch:`<path d="M8 30l2-13h12l2 13z" fill="#e6d6b6"/><path d="M13 30v-6h6v6z" fill="#8a5c3c"/><path d="M6 10h20v8H6z" fill="#b07a45"/><path d="M3 11L16 2l13 9z" fill="#4c8dff"/><path d="M10 14L1 16M22 14l9 2" stroke="#aab4c3" stroke-width="2.500" stroke-linecap="round"/>`,
 // 등대: 줄무늬 탑과 빛줄기
 beacon:`<path d="M16 7L0 2v9zM16 7l16-5v9z" fill="#ffe08a" opacity=".8"/><path d="M12 11h8l3 19H9z" fill="#fff"/><path d="M11 15l10 3v4l-11-3zM10 24l12 3v3H9z" fill="#4c8dff"/><path d="M12 4h8v7h-8z" fill="#ffe08a" stroke="#6d7a8c" stroke-width="1.500"/><path d="M11 4l5-4 5 4z" fill="#e5534b"/>`,
 // 용병 여관: 집과 맥주잔 간판
 inn:`<path d="M3 14h20v16H3z" fill="#f0dfbf"/><path d="M0 15L6 5h14l6 10z" fill="#d9805f"/><path d="M10 30v-8q3-4 6 0v8z" fill="#8a5c3c"/><path d="M5 18h4v4H5zM17 18h4v4h-4z" fill="#ffb03a"/><path d="M22 18h9v10h-9z" fill="#4c8dff"/><path d="M24 21h4v5h-4zM28 22h2v3h-2" fill="#f2c14e" stroke="#fff" stroke-width=".800"/>`,
 // 교역소: 줄무늬 천막과 금화
 market:`<path d="M5 12v18M27 12v18" stroke="#b07a45" stroke-width="2.500"/><path d="M3 20h26v9H3z" fill="#8a5c3c"/><path d="M5 3h22l4 10H1z" fill="#fff"/><path d="M5 3h5L8 13H1zM14 3h4l1 10h-6zM22 3h5l4 10h-7z" fill="#4c8dff"/><circle cx="16" cy="21" r="6" fill="#f2c14e" stroke="#b57f1c" stroke-width="1.500"/><path d="M16 18v6" stroke="#b57f1c" stroke-width="2.200"/>`,
 // 화약통 방책: 불꽃이 그려진 화약통과 말뚝
 powder:`<path d="M2 30L12 8M10 30L1 12M30 30L20 8M22 30l9-18" stroke="#b07a45" stroke-width="3" stroke-linecap="round"/><path d="M9 11h14q3 9 0 19H9q-3-10 0-19z" fill="#b5563a"/><path d="M8 15h16M8 26h16" stroke="#aab4c3" stroke-width="2.200"/><path d="M16 16q4 4 2 7h-4q-2-3 2-7z" fill="#ffd65a"/><path d="M16 11q0-5 4-6" fill="none" stroke="#d8b07a" stroke-width="2"/><circle cx="22" cy="4" r="3" fill="#ffb03a"/>`,
 // 그물 투척: 추가 달린 그물
 net:`<g fill="none" stroke="#e8cf98" stroke-width="1.800"><path d="M16 3Q6 9 3 26M16 3q-6 10-6 25M16 3v26M16 3q6 10 6 25M16 3q10 6 13 23M9 10q7 4 14 0M5 18q11 6 22 0M3 26q13 6 26 0"/></g><g fill="#aab4c3"><circle cx="3" cy="26" r="2.500"/><circle cx="10" cy="28" r="2.500"/><circle cx="16" cy="29" r="2.500"/><circle cx="22" cy="28" r="2.500"/><circle cx="29" cy="26" r="2.500"/><circle cx="16" cy="3" r="2.500"/></g>`,
 // 상륙 작전: 방패를 건 돛단배
 landing:`<path d="M14 20V2" stroke="#b07a45" stroke-width="2.500"/><path d="M16 3q12 3 11 15-5-2-11 0z" fill="#fff"/><path d="M17 7q6 2 9 7v4q-4-5-10-6z" fill="#4c8dff"/><path d="M12 5Q4 9 4 18h8z" fill="#fff"/><path d="M1 19h30l-4 8q-11 4-22 0z" fill="#8a5c3c"/><g fill="#f2c14e"><circle cx="9" cy="23" r="2.500"/><circle cx="16" cy="23" r="2.500"/><circle cx="23" cy="23" r="2.500"/></g><path d="M0 29q4-3 8 0t8 0 8 0 8 0" fill="none" stroke="#7cc4f0" stroke-width="2.500"/>`,
 // 견습 법사: 마법사 모자와 별
 spellblade:`<path d="M27 1l3 3-15 17-4-4z" fill="#d9c8ff" stroke="#7a5fd0" stroke-width="1.500"/><path d="M7 14l11 11-2 2L5 16z" fill="#f2c14e"/><path d="M9 21l3 3-6 6-3-3z" fill="#4c8dff"/><path d="M8 1l1.500 4L14 6.500 9.500 8 8 12 6.500 8 2 6.500 6.500 5z" fill="#b48cff"/><path d="M26 19l1.200 3.300L30.500 23.500l-3.300 1.200L26 28l-1.200-3.300-3.300-1.200 3.300-1.200z" fill="#f1eaff"/>`,
 adept:`<path d="M1 23q15-7 28 0-14 7-28 0z" fill="#5b4fa0"/><path d="M6 21Q8 8 21 2q-3 5 4 19-10 4-19 0z" fill="#5b4fa0"/><path d="M6 20q9 4 19 0l-1-4q-9 4-17 0z" fill="#f2c14e"/><path d="M27 3l1.500 3.500L32 8l-3.500 1.500L27 13l-1.500-3.500L22 8l3.500-1.500z" fill="#ffe08a"/>`,
 // 마나 화수분: 마나가 넘쳐흐르는 항아리
 manapot:`<path d="M16 0q5 6 3.500 9.500-3.500 4-7 0Q11 6 16 0z" fill="#5fb4ff"/><path d="M9 13h14q8 6 6 12-2 6-8 6H11q-6 0-8-6-2-6 6-12z" fill="#8b80c4"/><path d="M3 20q13 5 26 0v5q-13 5-26 0z" fill="#4c8dff"/><ellipse cx="16" cy="13" rx="10" ry="3.500" fill="#f2c14e"/><ellipse cx="16" cy="12.500" rx="7.500" ry="2.200" fill="#6fdcff"/><path d="M22 13q5 1 4 7a2 2 0 0 1-4 0z" fill="#6fdcff"/><path d="M7 18q-2 3-1.500 6" fill="none" stroke="#d6cff5" stroke-width="2" stroke-linecap="round"/>`,
 // 찰흙 골렘: 네모난 얼굴과 주먹
 golem:`<path d="M7 5h18v13H7z" fill="#c99b78"/><path d="M3 16h26v13H3z" fill="#b98a68"/><path d="M0 17h8v12H0zM24 17h8v12h-8z" fill="#a4785a"/><path d="M10 10h4v4h-4zM18 10h4v4h-4z" fill="#8fe3ff"/><path d="M16 18l5 5-5 5-5-5z" fill="#4c8dff"/><path d="M7 5q4-5 8 0z" fill="#7fb35a"/>`,
 // 룬 골렘: 푸른 돌 골렘과 보랏빛 룬
 runegolem:`<path d="M7 5h18v13H7z" fill="#8f9ab5"/><path d="M3 16h26v13H3z" fill="#7b86a3"/><path d="M0 17h8v12H0zM24 17h8v12h-8z" fill="#66708f"/><path d="M9 10h14v4H9zM16 17l5 5-5 5-5-5zM3 19h2v8H3zM27 19h2v8h-2z" fill="#c9b0ff"/><path d="M7 5l1-5 4 5zM25 5l-1-5-4 5z" fill="#c9b0ff"/><path d="M8 28h16v2H8z" fill="#4c8dff"/>`,
 // 골렘 창조: 작은 골렘들이 모여 커다란 골렘이 됨
 forge:`<path d="M9 3h14v10H9z" fill="#c99b78"/><path d="M5 11h22v13H5z" fill="#b98a68"/><path d="M1 11h7v14H1zM24 11h7v14h-7z" fill="#a4785a"/><path d="M12 7h3v3h-3zM17 7h3v3h-3z" fill="#ffe08a"/><path d="M16 12l5 5-5 5-5-5z" fill="#ff9d5c"/><path d="M0 28l6-3v6zM32 28l-6-3v6z" fill="#c9b0ff"/><path d="M9 26h6v5H9zM17 26h6v5h-6z" fill="#8f9ab5"/>`,
 // 연구. 골렘학 실험: 설계도 위의 골렘 얼굴, 현자의 돌: 플라스크 안의 붉은 보석
 golemry:`<path d="M3 3h26v26H3z" fill="#2f5fa8"/><path d="M3 10h26M3 22h26M10 3v26M22 3v26" stroke="#5f8fd8" stroke-width="1"/><path d="M9 9h14v11H9z" fill="#c99b78"/><path d="M11 12h4v4h-4zM17 12h4v4h-4z" fill="#8fe3ff"/><path d="M7 21h18v5H7z" fill="#a4785a"/><path d="M24 31l6-9 2 1.500-6 8.500-2.500 1z" fill="#f2c14e"/>`,
 philstone:`<path d="M12 1h8v9l9 16q1 5-4 5H7q-5 0-4-5l9-16z" fill="#bfeaff" opacity=".75"/><path d="M8 18h16l4.500 8q1 4-4 4h-17q-5 0-4-4z" fill="#8a3fc0"/><path d="M16 13l7 6-7 10-7-10z" fill="#e5354b"/><path d="M16 13l3 6-3 10-3-10z" fill="#ff8a98"/><path d="M11 0h10v3H11z" fill="#f2c14e"/>`,
 // 서리 마법사: 눈송이가 달린 지팡이
 froster:`<path d="M4 30L15 18" stroke="#8fb6d8" stroke-width="3.500" stroke-linecap="round"/><g stroke="#8fe3ff" stroke-width="2.800" stroke-linecap="round"><path d="M20 1v22M10.500 6.500l19 11M29.500 6.500l-19 11"/></g><g stroke="#fff" stroke-width="1.800" stroke-linecap="round" fill="none"><path d="M17 3l3 3 3-3M17 21l3-3 3 3"/></g><circle cx="20" cy="12" r="3" fill="#fff"/>`,
 // 공중부양 빗자루: 날아가는 빗자루
 gargoyle:`<path d="M12 14Q6 3 0 6q1 6 3 8-1 5 2 6 1 5 8 4zM20 14q6-11 12-8-1 6-3 8 1 5-2 6-1 5-8 4z" fill="#4d5462"/><path d="M11 17h10l3 13H8z" fill="#7d8594"/><path d="M14 19h4v9h-4z" fill="#4c8dff"/><path d="M10 9L8 1l6 5zM22 9l2-8-6 5z" fill="#5b6270"/><circle cx="16" cy="11" r="6.500" fill="#949cab"/><circle cx="13.500" cy="10.500" r="1.400" fill="#7dffe0"/><circle cx="18.500" cy="10.500" r="1.400" fill="#7dffe0"/><path d="M13 14h6l-1 4-1-2h-2l-1 2z" fill="#f0e6d0"/>`,
 skybroom:`<path d="M12 20L30 5" stroke="#b07a45" stroke-width="3.500" stroke-linecap="round"/><path d="M15 17L9 13Q3 18 1 30q12-1 18-8z" fill="#e8c765"/><path d="M8 14l11 9-2 2L6 16z" fill="#e5534b"/><path d="M3 5h9M1 10h6M24 25h7M21 30h7" stroke="#bfeaff" stroke-width="2" stroke-linecap="round"/>`,
 // 화염 마법사: 손 위의 불꽃
 pyro:`<path d="M16 1q9 7 8 15-1 8-8 8t-8-7q0-5 3-8 1 3 3 3 1-5 2-11z" fill="#ff7a2e"/><path d="M16 11q5 4 4 8-1 4-4 4t-4-4q1-4 4-8z" fill="#ffe08a"/><path d="M4 22q6 5 12 5t12-5l2 3q-6 7-14 7T2 25z" fill="#d99f6c"/>`,
 // 거울 환술사: 손거울과 비친 그림자
 mirror:`<path d="M16 20v11" stroke="#f2c14e" stroke-width="4" stroke-linecap="round"/><ellipse cx="16" cy="11" rx="10" ry="11" fill="#f2c14e"/><ellipse cx="16" cy="11" rx="7" ry="8" fill="#bff0ff"/><path d="M12 11l5-6M13 15l7-8" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M3 24l1 2.500L6.500 28 4 29l-1 3-1-3-2-1 2-1.500zM28 22l1 2.500 2.500 1.500-2.500 1-1 3-1-3-2.500-1 2.500-1.500z" fill="#d9c8ff"/>`,
 // 대마법사: 고리 지팡이와 세 원소
 archmage:`<path d="M16 31V15" stroke="#f2c14e" stroke-width="3.500" stroke-linecap="round"/><circle cx="16" cy="9" r="7" fill="none" stroke="#f2c14e" stroke-width="3"/><path d="M16 4l1.500 3.500L21 9l-3.500 1.500L16 14l-1.500-3.500L11 9l3.500-1.500z" fill="#fff"/><circle cx="5" cy="19" r="4" fill="#8fe3ff"/><circle cx="27" cy="19" r="4" fill="#ff7a2e"/><circle cx="25" cy="28" r="3.500" fill="#ffe08a"/>`,
 // 수정 마탑: 탑 위의 보라색 수정
 crystal:`<path d="M10 31l2-13h8l2 13z" fill="#f4effc"/><path d="M11 24h10l.5 3h-11z" fill="#4c8dff"/><path d="M8 15h16l-3 4H11z" fill="#8b80aa"/><path d="M16 0l6 7-6 8-6-8z" fill="#b48cff"/><path d="M16 0v15l-6-8z" fill="#e2d2ff"/><path d="M23 5l4-1-1 3 5-2" fill="none" stroke="#ffe08a" stroke-width="2"/>`,
 // 얼음 첨탑: 솟은 얼음 기둥
 icespire:`<path d="M16 1l6 25H10z" fill="#8fe3ff"/><path d="M16 1v25h-6z" fill="#dff9ff"/><path d="M6 12l5 14H3zM26 10l3 16h-8z" fill="#bff0ff"/><path d="M2 26h28v5H2z" fill="#8b80aa"/><path d="M2 26h28v2H2z" fill="#4c8dff"/>`,
 // 마나 샘: 분수와 물방울
 manawell:`<path d="M16 1q6 7 4 11-4 5-8 0-2-4 4-11z" fill="#8fe3ff"/><path d="M14 16h4v9h-4z" fill="#f4effc"/><path d="M7 16h18l-4 4H11z" fill="#f4effc"/><ellipse cx="16" cy="25" rx="14" ry="6" fill="#8b80aa"/><ellipse cx="16" cy="24" rx="11" ry="4" fill="#6fdcff"/><path d="M8 18q-3 2-3 5M24 18q3 2 3 5" fill="none" stroke="#6fdcff" stroke-width="2"/>`,
 // 룬 장벽: 룬이 빛나는 두 기둥 사이의 벽
 runewall:`<path d="M7 9h18v19H7z" fill="#b48cff"/><path d="M1 7l4-5 4 5v23H1zM23 7l4-5 4 5v23h-8z" fill="#8b80aa"/><path d="M5 10v12M5 12l2 3M27 10v12M27 12l-2 3" stroke="#8fe3ff" stroke-width="2"/><path d="M16 12l6 7-6 7-6-7z" fill="#4c8dff"/><circle cx="16" cy="19" r="2.500" fill="#fff3b0"/>`,
 // 눈보라: 눈송이와 고드름
 firewall:`<path d="M1 26h30v5H1z" fill="#8a5a3f"/><path d="M1 27Q0 17 6 9q1 6 4 8 0-9 6-16 1 9 5 13 2-3 4-6 7 9 6 19z" fill="#e5534b"/><path d="M4 27q0-6 4-10 2 5 4 5 0-8 4-13 2 9 5 12 2-1 3-4 5 5 4 10z" fill="#ff9d2e"/><path d="M8 27q0-4 2-5l3 3 3-8 4 8 3-3q2 2 1 5z" fill="#ffd65a"/>`,
 ignite:`<path d="M3 31l3-6 3 3-5 3z" fill="#8a5a33"/><path d="M4 21l7 7-2 2-7-7z" fill="#f2c14e"/><path d="M8 24L24 7l2 2L11 26z" fill="#dfe6ee"/><path d="M12 21q-3-7 2-11 0 3 2 4-1-7 5-12 0 5 3 7 0-4 3-6 5 9-1 15-5 6-14 3z" fill="#ff7a2e"/><path d="M15 19q-1-4 2-6 0 2 2 3 0-5 3-8 1 4 3 5 1 4-3 6-4 2-7 0z" fill="#ffd65a"/>`,
 condense:`<path d="M16 5l8 7-3 12H11L8 12z" fill="#6fdcff"/><path d="M16 5l3 8-3 11-3-11z" fill="#e8fbff"/><path d="M1 1l8 3-5 5zM31 1l-8 3 5 5zM1 31l8-3-5-5zM31 31l-8-3 5-5z" fill="#b48cff"/>`,
 critmax:`<path d="M16 0l4 9 10-3-5 9 7 6-10 1-1 10-6-7-8 6 1-10-8-4 9-4-3-9 8 5z" fill="#b48cff"/><path d="M16 7l2 6 6-1-4 5 3 4-6 0-2 5-3-5-6 1 4-5-3-5 6 1z" fill="#ffd65a"/><circle cx="15.500" cy="16.500" r="3" fill="#fff"/>`,
 firemaster:`<circle cx="16" cy="16" r="14.500" fill="#8f2a1c" stroke="#ffd65a" stroke-width="1.500"/><path d="M16 4q8 7 7 14-1 8-7 8t-7-8q0-4 3-6 0 3 2 4 2-6 2-12z" fill="#ff7a2e"/><path d="M16 14q4 4 3 8-1 3-3 3t-3-3q0-4 3-8z" fill="#ffe08a"/>`,
 frostmaster:`<circle cx="16" cy="16" r="14.500" fill="#2f5fa8" stroke="#dff9ff" stroke-width="1.500"/><g stroke="#8fe3ff" stroke-width="2.400" stroke-linecap="round"><path d="M16 5v22M6.500 10.500l19 11M25.500 10.500l-19 11"/></g><g stroke="#fff" stroke-width="1.600" fill="none" stroke-linecap="round"><path d="M13 7l3 3 3-3M13 25l3-3 3 3M7 14l4-1-1-4M25 18l-4 1 1 4M7 18l4 1-1 4M25 14l-4-1 1-4"/></g>`,
 blizzard:`<path d="M2 31l4-13 4 13zM11 31l5-17 5 17zM22 31l4-12 4 12z" fill="#8fe3ff"/><g stroke="#fff" stroke-width="2.200" stroke-linecap="round"><path d="M8 2v10M3.500 4.500l9 5M12.500 4.500l-9 5M24 3v10M19.500 5.500l9 5M28.500 5.500l-9 5"/></g>`,
 // 연쇄 번개: 적 사이를 잇는 번개
 // 순간 결빙: 얼음덩이에 갇힌 사람
 freeze:`<path d="M6 7l10-6 10 6 2 17-12 7-12-7z" fill="#8fe3ff"/><path d="M6 7l10 4 10-4-10-6z" fill="#dff9ff"/><circle cx="16" cy="15" r="3.500" fill="#2f6f9f"/><path d="M10.500 26c0-9 11-9 11 0z" fill="#2f6f9f"/><path d="M9 11l2 9" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
 // 마나탄: 꼬리를 끄는 보랏빛 구슬
 bolt:`<path d="M31 3L20 23 9 13z" fill="#7a5fd0"/><path d="M27 7L18 20l-6-6z" fill="#b48cff"/><circle cx="12" cy="20" r="8" fill="#b48cff"/><circle cx="11" cy="21" r="4" fill="#fff"/>`,
 chain:`<path d="M12 0L4 14h6L6 26l9-5 2 6 8-9 1 7 6-6" fill="none" stroke="#ffe08a" stroke-width="3.500" stroke-linejoin="round"/><g fill="#e5534b"><circle cx="5" cy="27" r="3"/><circle cx="17" cy="28" r="3"/><circle cx="28" cy="25" r="3"/></g>`,
 // 공간 이동: 차원문과 뒤로 가는 화살표
 portal:`<path d="M5 30V15a11 12 0 0 1 22 0v15h-5V15a6 7 0 0 0-12 0v15z" fill="#8b93a6"/><path d="M10 30V15a6 7 0 0 1 12 0v15z" fill="#7a5fd0"/><path d="M16 11l6 7h-4v8h-4v-8h-4z" fill="#fff"/><circle cx="16" cy="4" r="2.500" fill="#f2c14e"/>`,
 // 시간 가속: 뒤로 바람을 남기는 시계
 haste:`<path d="M1 9h9M0 16h7M1 23h9" stroke="#c9b0ff" stroke-width="2.600" stroke-linecap="round"/><circle cx="20" cy="17" r="11" fill="#7a5fd0" stroke="#f2c14e" stroke-width="2.500"/><circle cx="20" cy="17" r="7.500" fill="#f4effc"/><path d="M20 12v5l4 3" fill="none" stroke="#33264f" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 2h6v3h-6z" fill="#f2c14e"/>`,
 // 마나 순환: 물방울을 감싸고 도는 화살표
 manaflow:`<path d="M16 8q7 8 4 12-4 5-8 0-3-4 4-12z" fill="#6fdcff"/><g fill="none" stroke="#b48cff" stroke-width="3" stroke-linecap="round"><path d="M4 19A12.500 12.500 0 0 1 23 5"/><path d="M28 13A12.500 12.500 0 0 1 9 27"/></g><path d="M20 0l9 6-9 5zM12 32l-9-6 9-5z" fill="#b48cff"/>`,
 push:`<ellipse cx="22" cy="16" rx="9" ry="14" fill="#7a5fd0"/><ellipse cx="22" cy="16" rx="5.500" ry="10" fill="#d9c8ff"/><path d="M24 13H11V7L0 16l11 9v-6h13z" fill="#fff"/>`,
 // 유성 낙하: 불꼬리가 달린 바위
 meteor:`<path d="M32 0L8 13l8 14z" fill="#e5534b"/><path d="M30 3L10 14l6 10z" fill="#ff9d2e"/><path d="M4 17l7-6 8 2 3 8-4 8-9 2-6-6z" fill="#8a6a78"/><path d="M8 17l4-2 2 4-4 2zM14 24l4-1-2 4z" fill="#ffd65a"/>`,
 // 약탈자: 휜 칼과 전리품 자루
 raider:`<path d="M5 29Q0 17 11 15h5q11 2 7 14-9 3-18 0z" fill="#c79a62"/><path d="M9 15l-2-5h12l-2 5z" fill="#c79a62"/><path d="M8 14h11v2.500H8z" fill="#4c8dff"/><circle cx="14" cy="23" r="4" fill="#f2c14e"/><path d="M19 21Q30 15 27 1q6 13-5 23z" fill="#dfe6ee"/><path d="M17 19l6 7" stroke="#f2c14e" stroke-width="2.500" stroke-linecap="round"/>`,
 // 초원 기수: 말 머리와 창
 rider:`<path d="M28 31V7" stroke="#b07a45" stroke-width="2.500" stroke-linecap="round"/><path d="M28 0l3.500 7h-7z" fill="#dfe6ee"/><path d="M27 9l-7 3 7 4z" fill="#4c8dff"/><path d="M12 3l3 4q8 4 8 24H8q0-8 3-12l-6 3q-4-1-3-5l8-10z" fill="#a8764a"/><path d="M14 5q11 3 11 26h-5q0-18-7-23z" fill="#4a3021"/><circle cx="11" cy="11" r="1.500" fill="#1d2433"/><path d="M4 16l6 4M7 11l1 8" stroke="#f2c14e" stroke-width="1.800"/>`,
 // 기마 궁수: 말편자와 활
 horsebow:`<path d="M8 3Q27 5 27 29" fill="none" stroke="#b07a45" stroke-width="3.500" stroke-linecap="round"/><path d="M8 3l19 26" stroke="#e8ecf2" stroke-width="1.200"/><path d="M8 25L26 9" stroke="#d8b07a" stroke-width="2.500"/><path d="M31 4l-2 8-6-6z" fill="#dfe6ee"/><path d="M3 18Q0 30 9 30t7-11" fill="none" stroke="#aab4c3" stroke-width="4"/><path d="M8 25l-3 1 1-4z" fill="#4c8dff"/>`,
 // 횃불꾼: 타오르는 횃불
 torch:`<path d="M9 31l6-14" stroke="#b07a45" stroke-width="4.500" stroke-linecap="round"/><path d="M11 13l11 4-3 5-9-4z" fill="#6f4824"/><path d="M19 0q10 7 8 13-2 6-8 5-8-2-7-9 1-3 4-5 0 3 2 4 2-3 1-8z" fill="#ff7a2e"/><path d="M19 8q5 3 3 7-2 3-5 1-3-3 2-8z" fill="#ffe08a"/>`,
 // 전쟁 북꾼: 북과 북채
 drummer:`<path d="M4 14h24v11q-12 8-24 0z" fill="#4c8dff"/><path d="M4 16l6 12 6-12 6 12 6-12" fill="none" stroke="#f2c14e" stroke-width="2"/><ellipse cx="16" cy="14" rx="12" ry="5" fill="#efe3c8" stroke="#8a5c3c" stroke-width="2"/><path d="M4 1l9 11M28 1l-9 11" stroke="#b07a45" stroke-width="2.500" stroke-linecap="round"/><g fill="#e5534b"><circle cx="13" cy="12" r="2.500"/><circle cx="19" cy="12" r="2.500"/></g>`,
 // 매사냥꾼: 날개를 편 매
 falconer:`<path d="M16 13Q10 2 0 5q1 9 13 14zM16 13Q22 2 32 5q-1 9-13 14z" fill="#8a5c3c"/><path d="M16 13Q11 6 4 7q3 6 10 9zM16 13q5-7 12-6-3 6-10 9z" fill="#c98f4a"/><path d="M12 13q4-5 8 0l-1 10 3 7H10l3-7z" fill="#a8764a"/><circle cx="16" cy="10" r="4.500" fill="#f3ecdd"/><path d="M14.500 11h3L16 15z" fill="#f2c14e"/><g fill="#1d2433"><circle cx="14" cy="9.500" r="1"/><circle cx="18" cy="9.500" r="1"/></g><path d="M13 19h6v2.500h-6z" fill="#4c8dff"/>`,
 // 전쟁 매머드: 엄니가 긴 매머드 얼굴
 mammoth:`<path d="M4 13Q4 2 16 2t12 11q0 6-5 9H9q-5-3-5-9z" fill="#8a6248"/><path d="M8 5Q9 0 16 0t8 5q-8 4-16 0z" fill="#5b4030"/><path d="M1 9q5-3 6 3l-1 8Q0 17 1 9zM31 9q-5-3-6 3l1 8q6-3 5-11z" fill="#6a4835"/><path d="M13 14h6l-1 13q0 4 4 3-1 3-5 2-4-1-4-6z" fill="#7a5540"/><path d="M9 19q-3 11 5 11-4-4-1-11zM23 19q3 11-5 11 4-4 1-11z" fill="#f3efe2"/><path d="M10 6h12l-2 4h-8z" fill="#4c8dff"/><g fill="#1d2433"><circle cx="11" cy="13" r="1.500"/><circle cx="21" cy="13" r="1.500"/></g>`,
 // 대족장: 뿔 투구
 chieftain:`<path d="M7 14Q0 11 1 1q3 7 10 8zM25 14q7-3 6-13-3 7-10 8z" fill="#f3efe2"/><path d="M5 17Q5 5 16 5t11 12z" fill="#8793a5"/><path d="M4 15h24v4.500H4z" fill="#f2c14e"/><path d="M7 19h18v5q-9 7-18 0z" fill="#e0ab78"/><path d="M9 24q7-4 14 0l-3 7h-8z" fill="#2b2320"/><path d="M14.500 5h3v17h-3z" fill="#f2c14e"/><circle cx="16" cy="9" r="2.500" fill="#4c8dff"/><g fill="#1d2433"><circle cx="11.500" cy="21.500" r="1.300"/><circle cx="20.500" cy="21.500" r="1.300"/></g>`,
 // 나무 망루: 기둥 위의 발판
 nest:`<path d="M8 31l3-15M24 31l-3-15M9 28l12-9M23 28l-12-9" stroke="#b07a45" stroke-width="2.800" stroke-linecap="round"/><path d="M5 11h22v6H5z" fill="#8a5c3c"/><path d="M5 11h22v2H5z" fill="#4c8dff"/><path d="M16 0L5 7h22z" fill="#c9a86a"/><path d="M8 7v4M24 7v4" stroke="#b07a45" stroke-width="2"/><path d="M12 9h15" stroke="#dfe6ee" stroke-width="1.800"/><path d="M32 9l-5-2.500v5z" fill="#dfe6ee"/>`,
 // 전리품 더미: 금화 더미와 잔
 hoard:`<path d="M1 29Q5 17 16 15t15 14z" fill="#f2c14e"/><g fill="none" stroke="#b57f1c" stroke-width="1.500"><circle cx="9" cy="25" r="3"/><circle cx="17" cy="21" r="3"/><circle cx="24" cy="26" r="3"/></g><path d="M9 2h12q0 9-4.500 10v4h3v2h-9v-2h3v-4Q9 11 9 2z" fill="#ffe08a" stroke="#b57f1c" stroke-width="1"/><path d="M25 12l3 3-3 4-3-4z" fill="#e5534b"/><path d="M4 16l3 2-2 4-3-3z" fill="#7cc4f0"/>`,
 // 조상 토템: 얼굴을 새긴 기둥
 totem:`<path d="M10 9L0 5q0 8 10 10zM22 9l10-4q0 8-10 10z" fill="#e6cf8f"/><path d="M10 4h12v12H10z" fill="#4c8dff"/><path d="M9 16h14v14H9z" fill="#b07a45"/><path d="M8 15h16v2.500H8zM7 29h18v3H7z" fill="#6f4824"/><g fill="#fff3b0"><circle cx="13" cy="8.500" r="1.800"/><circle cx="19" cy="8.500" r="1.800"/><circle cx="13" cy="21.500" r="1.800"/><circle cx="19" cy="21.500" r="1.800"/></g><path d="M16 9.500l2 4h-4z" fill="#f2c14e"/><path d="M12.500 26h7" stroke="#3b2f2a" stroke-width="2"/><path d="M13 4l-1-4 4 2 4-2-1 4z" fill="#e5534b"/>`,
 // 말 우리: 울타리와 말 머리
 stable:`<path d="M14 2l3 3q6 3 6 18H11q0-6 2-9l-5 2q-3-1-2-4l6-7z" fill="#a8764a"/><path d="M16 4q8 3 8 19h-4q0-13-5-17z" fill="#4a3021"/><circle cx="13.500" cy="8.500" r="1.200" fill="#1d2433"/><path d="M3 15v16M16 19v12M29 15v16" stroke="#b07a45" stroke-width="3.500" stroke-linecap="round"/><path d="M1 21h30M1 27h30" stroke="#d29a5e" stroke-width="2.800"/><path d="M26 5h6l-2 3 2 3h-6z" fill="#4c8dff"/>`,
 // 수레 방벽: 덮개를 씌운 짐수레
 wagon:`<path d="M4 17Q4 4 16 4t12 13z" fill="#efe3c8"/><path d="M10 17q0-10 3-13h3q-3 5-3 13zM19 17q0-9-1-13h3q2 4 1 13z" fill="#4c8dff"/><path d="M2 16h28l-3 7H5z" fill="#8a5c3c"/><g fill="#2b323e" stroke="#d29a5e" stroke-width="2.200"><circle cx="9" cy="25" r="5"/><circle cx="23" cy="25" r="5"/></g><path d="M9 20v10M4 25h10M23 20v10M18 25h10" stroke="#d29a5e" stroke-width="1.500"/>`,
 // 전투의 함성: 뿔피리와 퍼지는 소리
 warcry:`<path d="M2 7q3 15 20 12l1-12q-2 4-8 4Q8 11 6 5z" fill="#f3efe2"/><path d="M2 7l4-2 1.500 4L4 12z" fill="#f2c14e"/><ellipse cx="22.500" cy="13" rx="3" ry="6.500" fill="#c79a62"/><path d="M10 11l-1 7M15 12v8" stroke="#e5534b" stroke-width="2.500"/><path d="M27 6q4 7 0 14M30 3q5 10 0 20" fill="none" stroke="#ffb03a" stroke-width="2"/><path d="M8 24l3 6 3-6M17 24l3 6 3-6" fill="none" stroke="#ff7a2e" stroke-width="2.500"/>`,
 // 모래 폭풍: 소용돌이치는 모래
 dust:`<g fill="none" stroke-linecap="round"><path d="M3 5h22q5 0 5 3t-5 3H9" stroke="#e8cf98" stroke-width="3.500"/><path d="M6 16h17q4 0 4 3t-4 3h-9" stroke="#c9a86a" stroke-width="3.500"/><path d="M11 27h9" stroke="#e8cf98" stroke-width="3.500"/></g><g fill="#c9a86a"><circle cx="4" cy="11" r="1.500"/><circle cx="29" cy="25" r="1.500"/><circle cx="6" cy="23" r="1.500"/><circle cx="25" cy="29" r="1.500"/></g>`,
 // 들소 몰이: 뿔을 앞세운 들소
 stampede:`<path d="M1 23q0-12 11-14 13-3 15 9l-2 7H4z" fill="#6d4c38"/><path d="M5 24v6M10 24v6M17 24v6M22 24v6" stroke="#4a3021" stroke-width="3" stroke-linecap="round"/><path d="M14 10q9-6 14 4l3 7q-2 5-7 4-10-3-10-15z" fill="#3b2a20"/><path d="M21 12q-2-8 5-9-2 5 2 8z" fill="#f3efe2"/><circle cx="26" cy="17" r="1.500" fill="#ffb03a"/><path d="M0 7h7M2 3h8" stroke="#e8cf98" stroke-width="2" stroke-linecap="round"/>`,
 // 세력 선택 창: 유랑 부족은 원형 천막과 깃발
 nomad:`<path d="M16 9V1" stroke="#b07a45" stroke-width="2"/><path d="M17 1h9l-2.500 2.500L26 6h-9z" fill="#e5534b"/><path d="M2 18Q6 8 16 8t14 10z" fill="#4c8dff"/><path d="M4 18h24v11H4z" fill="#efe3c8"/><path d="M4 18h24v3H4z" fill="#f2c14e"/><path d="M12.500 29v-8h7v8z" fill="#8e3b2f"/><path d="M4 23l4 6M8 21l4 6M28 23l-4 6M24 21l-4 6" stroke="#c79a62" stroke-width="1.500"/><path d="M0 28h32v3H0z" fill="#7fb35a"/>`,
 // 시작 화면: 컴퓨터, 맞댄 칼, 물음표
 pve:`<path d="M16 2v5" stroke="#aab4c3" stroke-width="2"/><circle cx="16" cy="3" r="2" fill="#e5534b"/><rect x="5" y="7" width="22" height="17" rx="4" fill="#9aa7b8"/><rect x="8" y="11" width="16" height="7" rx="2" fill="#242a34"/><g fill="#6fdcff"><circle cx="12" cy="14.500" r="2"/><circle cx="20" cy="14.500" r="2"/></g><path d="M11 21h10" stroke="#242a34" stroke-width="1.800"/><path d="M10 26h12v4H10z" fill="#6d7a8c"/>`,
 pvp:`<g stroke-linecap="round"><path d="M5 4l18 18" stroke="#4da3ff" stroke-width="4"/><path d="M27 4L9 22" stroke="#ff6b6b" stroke-width="4"/><path d="M17 25l8-8M7 17l8 8" stroke="#f2c14e" stroke-width="3"/><path d="M23 22l5 6M9 22l-5 6" stroke="#b07a45" stroke-width="3.500"/></g>`,
 room:`<circle cx="10" cy="11" r="7" fill="none" stroke="#f2c14e" stroke-width="4"/><path d="M15 16l12 12M22 23l4-4M18 19l3-3" stroke="#f2c14e" stroke-width="4" stroke-linecap="round"/>`,
 random:`<rect x="3" y="3" width="26" height="26" rx="6" fill="#5f73b8"/><path d="M11 12q0-5 5-5t5 5q0 3-5 5v3" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="25" r="2" fill="#fff"/>`,
 // 세력 선택 창: 왕국은 왕관(king), 성국은 빛나는 첨탑, 자유 도시 연합은 시계탑과 바다, 학회는 금빛 고리가 도는 탑
 academy:`<path d="M12 30l1-17h6l1 17z" fill="#f4effc"/><path d="M8 14L16 1l8 13z" fill="#4c8dff"/><path d="M3 30v-9h6v9zM23 30v-9h6v9z" fill="#e2d8f4"/><path d="M1 22l5-8 5 8zM21 22l5-8 5 8z" fill="#4c8dff"/><ellipse cx="16" cy="10" rx="13" ry="3.500" fill="none" stroke="#f2c14e" stroke-width="1.800"/><circle cx="4" cy="8" r="2" fill="#8fe3ff"/><circle cx="28" cy="12" r="2" fill="#ff9d2e"/><path d="M14 30v-6q2-3 4 0v6z" fill="#5b4a8a"/>`,
 league:`<path d="M3 15h8v12H3zM21 15h8v12h-8z" fill="#f0dfbf"/><path d="M1 16l6-6 6 6zM19 16l6-6 6 6z" fill="#d9805f"/><path d="M11 9h10v18H11z" fill="#fff6e0"/><path d="M10 10l6-9 6 9z" fill="#4c8dff"/><circle cx="16" cy="15" r="3.500" fill="#fff" stroke="#f2c14e" stroke-width="1.500"/><path d="M16 13v2h2" fill="none" stroke="#1d2433" stroke-width="1.200"/><path d="M14 27v-5q2-3 4 0v5z" fill="#8a5c3c"/><path d="M0 28q4-3 8 0t8 0 8 0 8 0v4H0z" fill="#5fa9bd"/>`,
 holy:`<g stroke="#f2c14e" stroke-width="2" stroke-linecap="round"><path d="M16 1v4M5 5l3 3M27 5l-3 3M1 14h4M27 14h4"/></g><path d="M16 6l6 10v14H10V16z" fill="#f3efe2"/><path d="M4 20h6v10H4zM22 20h6v10h-6z" fill="#d9d3c0"/><path d="M16 6l6 10H10z" fill="#f2c14e"/><path d="M13.500 30v-6q2.500-4 5 0v6z" fill="#8a5a33"/>`
};
const icon=k=>`<svg viewBox="0 0 32 32" aria-hidden="true">${ICONS[k]}</svg>`;
