const canvas = document.getElementById("tetris");
const context = canvas.getContext("2d");
context.scale(20,20);

const menu = document.getElementById("menu");
const gameUI = document.getElementById("gameUI");
const gameOverScreen = document.getElementById("gameOver");

document.getElementById("playBtn").onclick = startGame;
document.getElementById("restartBtn").onclick = startGame;

const colors=[null,"#FF0D72","#0DC2FF","#0DFF72","#F538FF","#FF8E0D","#FFE138","#3877FF"];

function createMatrix(w,h){
  const m=[]; 
  while(h--) m.push(new Array(w).fill(0));
  return m;
}

let arena;
let player;
let score;
let animationId;
let gameRunning=false;

function resetVariables(){
  arena=createMatrix(12,20);
  player={pos:{x:0,y:0},matrix:null};
  score=0;
  document.getElementById("score").innerText=0;
}

function createPiece(t){
 if(t==="T")return [[0,0,0],[1,1,1],[0,1,0]];
 if(t==="O")return [[2,2],[2,2]];
 if(t==="L")return [[0,3,0],[0,3,0],[0,3,3]];
 if(t==="J")return [[0,4,0],[0,4,0],[4,4,0]];
 if(t==="I")return [[0,5,0,0],[0,5,0,0],[0,5,0,0],[0,5,0,0]];
 if(t==="S")return [[0,6,6],[6,6,0],[0,0,0]];
 if(t==="Z")return [[7,7,0],[0,7,7],[0,0,0]];
}

function collide(arena,player){
 const[m,o]=[player.matrix,player.pos];
 for(let y=0;y<m.length;y++)
  for(let x=0;x<m[y].length;x++)
   if(m[y][x]!==0&&(arena[y+o.y]&&arena[y+o.y][x+o.x])!==0)
    return true;
 return false;
}

function merge(arena,player){
 player.matrix.forEach((r,y)=>
  r.forEach((v,x)=>{
    if(v) arena[y+player.pos.y][x+player.pos.x]=v;
  })
 );
}

function arenaSweep(){
 let rowCount=1;
 outer: for(let y=arena.length-1;y>=0;y--){
  for(let x=0;x<arena[y].length;x++)
    if(arena[y][x]===0) continue outer;

  arena.splice(y,1);
  arena.unshift(new Array(12).fill(0));
  y++;

  score += rowCount*10;
  rowCount *= 2;
  document.getElementById("score").innerText=score;
 }
}

function rotate(m){
 for(let y=0;y<m.length;y++)
  for(let x=0;x<y;x++)
   [m[x][y],m[y][x]]=[m[y][x],m[x][y]];
 m.forEach(r=>r.reverse());
}

function drawGrid(){
 context.strokeStyle="#222";
 context.lineWidth=0.05;
 for(let x=0;x<12;x++)
  for(let y=0;y<20;y++)
   context.strokeRect(x,y,1,1);
}

function drawMatrix(matrix,offset){
 matrix.forEach((row,y)=>
  row.forEach((value,x)=>{
   if(value!==0){
    context.fillStyle=colors[value];
    context.fillRect(x+offset.x,y+offset.y,1,1);
    context.strokeStyle="#000";
    context.strokeRect(x+offset.x,y+offset.y,1,1);
   }
  })
 );
}

function draw(){
 context.fillStyle="#000";
 context.fillRect(0,0,canvas.width,canvas.height);
 drawGrid();
 drawMatrix(arena,{x:0,y:0});
 drawMatrix(player.matrix,player.pos);
}

function playerReset(){
 const pieces="TJLOSZI";
 player.matrix=createPiece(pieces[Math.random()*pieces.length|0]);
 player.pos.y=0;
 player.pos.x=(arena[0].length/2|0)-(player.matrix[0].length/2|0);

 // GAME OVER uniquement quand on perd pendant la partie
 if(collide(arena,player)) endGame();
}

function playerDrop(){
 player.pos.y++;
 if(collide(arena,player)){
  player.pos.y--;
  merge(arena,player);
  arenaSweep();
  playerReset();
 }
 dropCounter=0;
}

document.addEventListener("keydown",e=>{
 if(!gameRunning) return;

 if(e.key==="ArrowLeft"){
   player.pos.x--;
   if(collide(arena,player)) player.pos.x++;
 }
 if(e.key==="ArrowRight"){
   player.pos.x++;
   if(collide(arena,player)) player.pos.x--;
 }
 if(e.key==="ArrowDown") playerDrop();
 if(e.key==="ArrowUp") rotate(player.matrix);
});

let dropCounter=0, dropInterval=1000, lastTime=0;

function update(time=0){
 if(!gameRunning) return;
 const delta=time-lastTime;
 lastTime=time;
 dropCounter+=delta;
 if(dropCounter>dropInterval) playerDrop();
 draw();
 animationId=requestAnimationFrame(update);
}

function startGame(){
 cancelAnimationFrame(animationId);
 resetVariables();

 menu.style.display="none";
 gameOverScreen.style.display="none";
 gameUI.style.display="block";

 gameRunning=true;
 playerReset();
 lastTime=0;
 update();
}

function endGame(){
 gameRunning=false;
 cancelAnimationFrame(animationId);
 gameOverScreen.style.display="flex";
}

/* ⭐⭐ IMPORTANT : AU CHARGEMENT DE LA PAGE ⭐⭐ */
window.onload = () => {
  menu.style.display="flex";
  gameUI.style.display="none";
  gameOverScreen.style.display="none";
};