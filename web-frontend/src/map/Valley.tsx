// All scenery is decorative. The same small shapes work at any screen density.
function Grove({x,y,count=6}:{x:number;y:number;count?:number}) {
  return <g>{Array.from({length:count},(_,i)=>{
    const dx = ((i*47)%119)-60;
    return <use key={i} href={i%3?'#pine':'#oak'} transform={'translate('+(x+dx)+' '+(y+i*11)+') scale('+(.65+(i%4)*.13)+')'}/>;
  })}</g>;
}

export default function Valley({narrow}:{narrow:boolean}) {
  return <svg className="valley" viewBox={narrow?"865 0 575 900":"0 0 1440 900"} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <pattern id="field" patternUnits="userSpaceOnUse" width="202" height="142">
        <path d="M29 45l-3-6m8 5 2-8m3 9 4-4m94 79-3-5m9 5 2-6" stroke="#a9cf8e" strokeWidth="2.5" strokeLinecap="round"/>
        <circle cx="111" cy="35" r="3" fill="#fff9d4"/><circle cx="119" cy="41" r="2.3" fill="#fff9d4"/>
        <ellipse cx="67" cy="104" rx="5" ry="2" fill="#b4d997"/>
      </pattern>
      <g id="pine">
        <ellipse cx="6" rx="25" ry="8" fill="#5b995c" opacity=".25"/>
        <path d="M0 0v-24" stroke="#886843" strokeWidth="8" strokeLinecap="round"/>
        <path d="M0-75Q-7-74-26-20Q-28-9 0-9T26-20Q7-74 0-75" fill="#488c69"/>
        <path d="M0-75Q-9-65-22-32Q1-22 19-38Q6-75 0-75" fill="#66ad72"/>
        <path d="M0-75Q-6-71-13-49Q-3-43 10-57Q3-75 0-75" fill="#a5d46f"/>
      </g>
      <g id="oak">
        <ellipse cx="5" rx="28" ry="9" fill="#6c9d4f" opacity=".25"/>
        <path d="M0 0v-24" stroke="#8d714d" strokeWidth="8" strokeLinecap="round"/>
        <circle cy="-36" r="28" fill="#74a954"/><circle cx="-4" cy="-41" r="24" fill="#a8cf59"/>
        <ellipse cx="-12" cy="-51" rx="12" ry="8" transform="rotate(-25 -12 -51)" fill="#cce575"/>
      </g>
      <g id="stone">
        <path d="M-16 0l4-52 11-8 14 8 3 52z" fill="#789385"/>
        <path d="M-16 0l4-52 11-8 3 60z" fill="#aabb9a"/>
        <path d="M0-39l6 8-6 8-6-8z" fill="#fff5ac"/>
        <path d="M-12-51l11-9 14 8-4 6-14-3-5 7z" fill="#83b161"/>
      </g>
      <path id="stream" d="M1516 145Q1275 177 1328 331T1320 572C1248 666 1097 627 1070 757S879 810 805 963"/>
      <path id="fan" d="M-3-4l-5-48h15l-4 48z" fill="#fff3cf" stroke="#bc975a" strokeWidth="2"/>
    </defs>
    <path fill="#bfdfa2" d="M0 0h1440v900H0z"/>
    <path fill="#cde8ae" d="M0 315Q412 261 494 99T840 0H1440V900H0Z"/>
    <path fill="#ddefbe" d="M0 450Q140 292 402 281T865 161Q1108 16 1440 182V900H0Z"/>
    <path fill="#c6e6a5" d="M0 698Q258 552 492 728T951 754T1440 738V900H0Z"/>
    <rect width="1440" height="900" fill="url(#field)"/>
    <g fill="none">
      <use href="#stream" stroke="#a7cd88" strokeWidth="92"/>
      <use href="#stream" stroke="#fff1b7" strokeWidth="74"/>
      <use href="#stream" stroke="#8ad3ca" strokeWidth="60"/>
      <use href="#stream" stroke="#c0f2de" strokeWidth="4" strokeDasharray="22 18 34 124"/>
    </g>
    <g transform="translate(1190 646) rotate(-22)">
      <rect x="-27" y="-51" width="54" height="102" fill="#e5b275" stroke="#b38153" strokeWidth="4"/>
      <path d="M0-48v96" stroke="#b98657" strokeWidth="49" strokeDasharray="3 10"/>
      <path d="M-29-52V54M29-52V54" stroke="#926943" strokeWidth="6" strokeLinecap="round"/>
    </g>
    <Grove x={65} y={14} count={14}/><Grove x={267} y={19} count={4}/>
    <Grove x={1404} y={483} count={15}/><Grove x={1144} y={33} count={6}/>
    <Grove x={911} y={37} count={4}/><Grove x={65} y={610} count={9}/>
    <Grove x={410} y={824} count={10}/><Grove x={710} y={887} count={6}/>
    <Grove x={1225} y={829} count={8}/><Grove x={1382} y={776} count={12}/>
    <g transform="translate(173 190)">
      <ellipse rx="70" ry="18" fill="#abcd80"/>
      <path d="M-34 0l10-77h48L34 0z" fill="#fff2c6"/><path d="M14-78L12 0h22L24-78" fill="#e9ca94"/>
      <path d="M-35-71Q0-136 35-71Z" fill="#db7d57"/>
      <path d="M-8 0v-14a8 8 0 1 1 16 0V0" fill="#87684a"/>
      <g transform="translate(0 -66) rotate(30)">
        <use href="#fan"/><use href="#fan" transform="rotate(90)"/><use href="#fan" transform="rotate(180)"/><use href="#fan" transform="rotate(270)"/>
        <circle r="7" fill="#966340"/>
      </g>
    </g>
    <use href="#stone" transform="translate(1034 158) scale(.8)"/>
    <use href="#stone" transform="translate(544 791) scale(.65)"/>
    <Grove x={249} y={173} count={3}/><Grove x={1290} y={76} count={5}/>
  </svg>;
}
