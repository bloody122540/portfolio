const layouts=[[],[]]
function add(kind,x,y,width,length){
  const left=Math.max(-2.55,x-width/2),right=Math.min(2.55,x+width/2)
  const front=Math.max(-1.45,y-length/2),back=Math.min(2,y+length/2)
  if(right>left&&back>front)layouts[kind].push([(left+right)/2,3.35+(front+back)/2,right-left,back-front])
}
for(let row=0;row<7;row++)for(let j=-3;j<=3;j++){
  add(0,1.2*j+(row%2?.3:-.3),1.7-row*.6,1.196,.596)
}
for(let row=0;row<17;row++)for(let j=-3;j<=3;j++){
  add(1,j*1.2+(.4*(row%3)-.4),1.8975-row*.205,1.198,.2034)
}
export default layouts
