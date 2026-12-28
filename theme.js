// Körs före första målningen så att sidan inte blinkar i fel tema
try{const t=localStorage.getItem('ais-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;if(localStorage.getItem('ais-motion')==='off')document.documentElement.dataset.motion='off';if(localStorage.getItem('ais-charts')==='off')document.documentElement.dataset.charts='off'}catch{}
