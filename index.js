const canvas = document.createElement('canvas');
document.querySelector('#setup').appendChild(canvas);
const context = canvas.getContext('2d');
const button = document.querySelector('#startBtn');



const canvasWidth = innerWidth;
const canvasHeight = innerHeight;
canvas.width = canvasWidth;
canvas.height = canvasHeight;


button.addEventListener('click',(e)=>{
    e.preventDefault();
    animation();
})

context.beginPath();
context.fillStyle="#0B0C10";
context.fillRect(0,0,canvasWidth,canvasHeight);

const gravitationalConstant =  6674.3; // scaled up for visualization actual 6.6743e-11


class Ball {
    constructor(x,y,radius,mass,velocity){
        this.radius = radius;
        this.x = x;
        this.y = y;
        this.mass = mass;
        this.force = {
            x : 0,
            y : 0
        }
        this.velocity = { 
            x: velocity.x, 
            y: velocity.y
        };
        this.acceleration = {
            x : 0,
            y : 0,
        }
        this.color = `hsl(${Math.random()*360},100%,50%)`;
    }

    draw() {
        context.beginPath();
        context.arc(this.x,this.y,this.radius,0 , Math.PI * 2, false);
        context.fillStyle= this.color;
        context.fill();
    }

    gravitationalPull(anotherObjectMass, distance, direction) {
        const resultantDistance = Math.hypot(distance.x,distance.y);
        const forceMag = gravitationalConstant * this.mass * anotherObjectMass / (resultantDistance * resultantDistance);
        const force = {
            x : forceMag * direction.x,
            y : forceMag * direction.y,
        }
        return force; 
    }

    update(force,timeElapsed) {
        this.acceleration = {
            x : force.x / this.mass,
            y : force.y / this.mass
        }
        this.x += this.velocity.x * timeElapsed + 0.5 * this.acceleration.x * timeElapsed * timeElapsed;
        this.y += this.velocity.y * timeElapsed + 0.5 * this.acceleration.y * timeElapsed * timeElapsed;

        this.velocity = {
            x : this.velocity.x + this.acceleration.x * timeElapsed,
            y : this.velocity.y + this.acceleration.y * timeElapsed,
        }
        this.draw();
    }
}

const balls = [];
let animationId ;
let lastTime = performance.now();
const animation = () => {
    animationId = requestAnimationFrame(animation);
    context.fillStyle = "#0B0C10";
    context.fillRect(0, 0, canvasWidth, canvasHeight);
    let start = performance.now();
    const timeElapsed = (start - lastTime)/1000;
    lastTime = start;
    balls.forEach((ball)=> {
        let netForce = {
            x : 0,
            y : 0
        }
        balls.forEach((secondBall)=> {
            if(ball !== secondBall) {
                const distance = {
                    x : secondBall.x - ball.x,
                    y : secondBall.y - ball.y
                }
                const direction = {
                    x : distance.x / Math.hypot(distance.x , distance.y),
                    y : distance.y / Math.hypot(distance.x , distance.y),
                }
                const gForce = ball.gravitationalPull(secondBall.mass,distance,direction);
                netForce.x += gForce.x;
                netForce.y += gForce.y;
            }
        });
        ball.force = netForce;
    });
    balls.forEach((ball,ballIndex)=>{
        ball.update(ball.force,timeElapsed);
        if((ball.x - ball.radius) > innerWidth || (ball.y - ball.radius) > innerHeight || (ball.x + ball.radius) < 0 || (ball.y + ball.radius) < 0) {
            balls.splice(ballIndex,1);
        }

    });
}


canvas.addEventListener('click',(e)=>{
    e.preventDefault();
    const radius = parseFloat(prompt("Enter Radius: "));
    const mass = parseFloat(prompt("Enter Mass: "));
    const velX = parseInt(prompt("Enter vel x: "));
    const velY = parseInt(prompt("Enter vel y: "));
    const ballObj = new Ball(e.clientX,e.clientY,radius,mass,{x : velX, y : velY});
    ballObj.draw();
    balls.push(ballObj);
});


addEventListener('resize',()=>{
    location.reload();
});

