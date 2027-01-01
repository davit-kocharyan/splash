import {formatDistance,type DistanceUnit} from './distance-units';
import type {leaderboardEntries} from './leaderboard';
type LeaderRow=ReturnType<typeof leaderboardEntries>[number];
const escape=(value:string)=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
let sequence=0;
/** Ribbons and numbered metal discs are deliberately distinct from progression stars. */
export function rankMedal(rank:number){
 if(rank>3)return `<span class="rank-number">${rank}</span>`;
 const colors=[['#fff2b2','#e5ad38','#ad6d21'],['#f7ffff','#b9cedb','#718a9d'],['#ffdac0','#d99a68','#925a3b']][rank-1],id='rank-medal-'+(++sequence);
 return `<svg class="rank-medal rank-medal-${rank}" width="34" height="40" viewBox="0 0 40 48" aria-hidden="true"><defs><linearGradient id="${id}" x2=".8" y2="1"><stop stop-color="${colors[0]}"/><stop offset=".55" stop-color="${colors[1]}"/><stop offset="1" stop-color="${colors[2]}"/></linearGradient></defs><path d="m10 31-3 16 9-4 5 5 2-17M23 31l3 17 5-5 7 2-5-16" fill="#2489ad" stroke="#b4ecea" stroke-width="1"/><circle cx="20" cy="21" r="17" fill="url(#${id})" stroke="${colors[0]}" stroke-width="1.5"/><circle cx="20" cy="21" r="12.5" fill="none" stroke="${colors[2]}" stroke-opacity=".5"/><path d="M9 18a12 12 0 0 1 11-9" fill="none" stroke="#fff9e6" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/><text x="20" y="27" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="19" font-weight="600" fill="${rank===2?'#405b70':'#795027'}">${rank}</text></svg>`;
}
export function leaderboardRows(rows:LeaderRow[],unit:DistanceUnit){return `<ol class="leader-list">${rows.map(row=>`<li class="leader-row ${row.isPlayer?'leader-row-you':''}" aria-label="Rank ${row.rank}, ${escape(row.name)}${row.isPlayer?', you':''}, ${row.metric==='distance'?formatDistance(row.score,unit):row.score+' points'}"><span class="leader-rank">${rankMedal(row.rank)}</span><span class="leader-person" title="${escape(row.name)}">${escape(row.name)}</span><strong class="leader-score">${row.metric==='distance'?formatDistance(row.score,unit):row.score.toLocaleString()}</strong></li>`).join('')}</ol>`}

/** Rank order stays semantic while CSS places silver/gold/bronze on a three-step podium. */
export function leaderboardPodium(rows:LeaderRow[]){
 return `<ol class="leader-podium" aria-label="This week’s top three">${rows.slice(0,3).map(row=>`<li class="podium-place podium-place-${row.rank} ${row.isPlayer?'podium-place-you':''}" aria-label="Rank ${row.rank}, ${escape(row.name)}, ${row.score} points"><span class="podium-medal">${rankMedal(row.rank)}</span><span class="podium-name" title="${escape(row.name)}">${escape(row.name)}</span><strong class="podium-score">${row.score.toLocaleString()}<small>points</small></strong><span class="podium-step" aria-hidden="true"><b class="podium-number">${row.rank}</b></span></li>`).join('')}</ol>`;
}
