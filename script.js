// Snake Game

window.onload = function() {
    // Canvas et contexte
    let canvas = document.getElementById("gameCanvas");
    let ctx = canvas.getContext("2d");

    // Canvas responsive
    const maxCanvasWidth = 600;
    const maxCanvasHeight = 600;
    const canvasWidth = Math.min(window.innerWidth - 20, maxCanvasWidth);
    const canvasHeight = Math.min(window.innerHeight - 100, maxCanvasHeight);
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    const blockSize = 30;

    // Jeu
    let snakee;
    let applee;
    let score;
    let delay;
    let isGameRunning = false;

    // High Score
    let highScore = localStorage.getItem("highScore") || 0;

    initStartScreen();

    // Écran de démarrage
    function initStartScreen() {
        ctx.save();
        ctx.font = "bold 40px sans-serif";
        ctx.fillStyle = "green";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("SNAKE CHAMPION", canvasWidth/2, canvasHeight/2 - 50);
        ctx.font = "bold 20px sans-serif";
        ctx.fillText("Appuyez sur ESPACE ou tap pour commencer !", canvasWidth/2, canvasHeight/2 + 50);
        ctx.restore();
    }

    
    // Démarrer le jeu
    
    function startGame() {
        snakee = new Snake([[6,4], [5,4], [4,4], [3,4]], "right");
        applee = new Apple([10,10]);
        score = 0;
        delay = 150;
        isGameRunning = true;

        refreshCanvas();
    }

    
    // Boucle principale
    
    function refreshCanvas() {
        if(!isGameRunning) return;

        snakee.advance();

        if(snakee.checkCollision()) {
            gameOver();
        } else {
            if(snakee.isEatingApple(applee)) {
                score++;
                snakee.ateApple = true;
                applee.setNewPosition(snakee.body);
                if(score % 5 === 0) speedUp();
            }

            ctx.clearRect(0, 0, canvasWidth, canvasHeight);
            snakee.draw();
            applee.draw();
            drawScore();

            setTimeout(refreshCanvas, delay);
        }
    }

    function speedUp() {
        delay = Math.max(50, delay / 1.5);
    }

    
    // Objet Snake
    
    function Snake(body, direction) {
        this.body = body;
        this.direction = direction;
        this.ateApple = false;

        // Dessiner le serpent
        this.draw = function() {
            ctx.save();
            let color = "green";
            if(score >= 5 && score < 10) color = "blue";
            else if(score >= 10 && score < 15) color = "orange";
            else if(score >= 15) color = "purple";

            for(let i = 0; i < this.body.length; i++) {
                drawBlock(ctx, this.body[i], color);
            }
            ctx.restore();
        }

        // Avancer
        this.advance = function() {
            let nextPosition = this.body[0].slice();

            switch(this.direction) {
                case "right": nextPosition[0] += 1; break;
                case "left": nextPosition[0] -= 1; break;
                case "up": nextPosition[1] -= 1; break;
                case "down": nextPosition[1] += 1; break;
            }

            // Wrap-around
            nextPosition[0] = (nextPosition[0] + canvasWidth / blockSize) % (canvasWidth / blockSize);
            nextPosition[1] = (nextPosition[1] + canvasHeight / blockSize) % (canvasHeight / blockSize);

            this.body.unshift(nextPosition);

            if(!this.ateApple) {
                this.body.pop();
            } else {
                this.ateApple = false;
            }
        }

        // Changer la direction
        this.setDirection = function(newDirection) {
            let allowedDirections;
            switch(this.direction) {
                case "left":
                case "right": allowedDirections = ["up", "down"]; break;
                case "up":
                case "down": allowedDirections = ["left", "right"]; break;
            }
            if(allowedDirections.indexOf(newDirection) > -1) this.direction = newDirection;
        }

        // Collision avec soi-même
        this.checkCollision = function() {
            let head = this.body[0];
            let rest = this.body.slice(1);
            return rest.some(segment => segment[0] === head[0] && segment[1] === head[1]);
        }

        // Manger la pomme
        this.isEatingApple = function(appleToEat) {
            let head = this.body[0];
            return head[0] === appleToEat.position[0] && head[1] === appleToEat.position[1];
        }
    }

    
    // Objet Apple
    
    function Apple(position) {
        this.position = position;

        this.draw = function() {
            ctx.save();
            ctx.fillStyle = "red";
            let radius = blockSize / 2;
            let x = this.position[0] * blockSize + radius;
            let y = this.position[1] * blockSize + radius;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2, true);
            ctx.fill();
            ctx.restore();
        }

        this.setNewPosition = function(snakeBody) {
            let newX, newY, overlap;
            do {
                newX = Math.floor(Math.random() * (canvasWidth / blockSize));
                newY = Math.floor(Math.random() * (canvasHeight / blockSize));
                overlap = snakeBody.some(seg => seg[0] === newX && seg[1] === newY);
            } while(overlap);
            this.position = [newX, newY];
        }
    }

    
    // Dessiner un bloc
    
    function drawBlock(ctx, position, color) {
        ctx.fillStyle = color || "#00cc00";
        ctx.fillRect(position[0] * blockSize, position[1] * blockSize, blockSize, blockSize);
    }

    
    // Affichage du score
    
    function drawScore() {
        ctx.save();
        ctx.font = "bold 20px sans-serif";
        ctx.fillStyle = "black";
        ctx.fillText(`Score: ${score} | High Score: ${highScore}`, 10, canvasHeight - 10);
        ctx.restore();
    }

    
    // Game Over
    
    function gameOver() {
        isGameRunning = false;

        if(score > highScore) {
            highScore = score;
            localStorage.setItem("highScore", highScore);
        }

        ctx.save();
        ctx.font = "bold 30px sans-serif";
        ctx.fillStyle = "red";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("GAME OVER", canvasWidth / 2, canvasHeight / 2 - 50);
        ctx.fillText(`Score: ${score} | High Score: ${highScore}`, canvasWidth / 2, canvasHeight / 2);
        ctx.fillText("Appuyez sur Espace ou tap pour rejouer !", canvasWidth / 2, canvasHeight / 2 + 50);
        ctx.restore();
    }

    
    // Contrôles clavier
    
    document.onkeydown = function(e) {
        let key = e.keyCode;
        let newDirection;

        switch(key) {
            case 37: newDirection = "left"; break;
            case 38: newDirection = "up"; break;
            case 39: newDirection = "right"; break;
            case 40: newDirection = "down"; break;
            case 32: if(!isGameRunning) startGame(); return;
            default: return;
        }
        if(isGameRunning) snakee.setDirection(newDirection);
    }

    
    // Contrôles swipe mobile
    
    let touchStartX, touchStartY;

    canvas.addEventListener("touchstart", e => {
        const touch = e.touches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
    });

    canvas.addEventListener("touchend", e => {
        const touch = e.changedTouches[0];
        const dx = touch.clientX - touchStartX;
        const dy = touch.clientY - touchStartY;
        let newDirection;

        if(Math.abs(dx) > Math.abs(dy)) {
            newDirection = dx > 0 ? "right" : "left";
        } else {
            newDirection = dy > 0 ? "down" : "up";
        }

        if(isGameRunning) snakee.setDirection(newDirection);
        else startGame();
    });

    
    // Bouton reset high score
    
    document.getElementById("resetScore").addEventListener("click", () => {
        localStorage.removeItem("highScore");
        highScore = 0;
        alert("High Score réinitialisé !");
    });
}
