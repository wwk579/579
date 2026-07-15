 (function(){
   'use strict';
 
   var canvas = document.createElement('canvas');
   canvas.id = 'meteor-canvas';
   canvas.style.cssText = 'position:fixed;top:0;left:0;z-index:1;pointer-events:none;width:100vw;height:100vh;';
   document.body.prepend(canvas);
   var ctx = canvas.getContext('2d');
   var dpr = window.devicePixelRatio || 1;
 
  function resize() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    MAX_METEORS = w < 768 ? 1 : 3;
    canvas.width = w * dpr;
     canvas.height = h * dpr;
     canvas.style.width = w + 'px';
     canvas.style.height = h + 'px';
   }
  resize();
  window.addEventListener('resize', resize);

  var MAX_METEORS = window.innerWidth < 768 ? 1 : 3;
   var meteors = [];
   var spawnTimer = 0;
 
   function Meteor() { this.reset(); }
 
   Meteor.prototype.reset = function() {
     if (Math.random() < 0.55) {
       this.x = Math.random() * window.innerWidth * 1.1 - window.innerWidth * 0.05;
       this.y = -10 - Math.random() * 40;
     } else {
       this.x = -10 - Math.random() * 40;
       this.y = Math.random() * window.innerHeight * 0.5;
     }
   var angle = Math.PI / 4 + (Math.random() - 0.5) * 0.35;
    this.speed = 1.2 + Math.random() * 2.0;
    this.vx = Math.cos(angle) * this.speed;
    this.vy = Math.sin(angle) * this.speed;
    this.trail = [];
    this.maxTrail = Math.floor(25 + Math.random() * 30);
    this.opacity = 0.5 + Math.random() * 0.25;
    this.pulse = Math.random() * Math.PI * 2;
     // unified blue hue — no gradient, just opacity falloff
     this.hue = 195 + Math.random() * 40;
     this.width = 2 + Math.random() * 2;
     this.fading = false;
   };
 
   Meteor.prototype.update = function() {
     this.trail.push({ x: this.x, y: this.y });
     if (this.trail.length > this.maxTrail) this.trail.shift();
     this.x += this.vx;
     this.y += this.vy;
     this.pulse += 0.02;
     if (!this.fading && (this.x > window.innerWidth + 80 || this.y > window.innerHeight + 80)) {
       this.fading = true;
     }
     if (this.fading) this.opacity -= 0.004;
     return this.opacity > 0.01;
   };
 
   Meteor.prototype.draw = function(c) {
     if (this.trail.length < 2) return;
     var len = this.trail.length;
   for (var i = 1; i < len; i++) {
     var t = i / len;
      // exponential falloff from head — realistic meteor trail
      var falloff = Math.pow(t, 1.8);
      var alpha = this.opacity * falloff;
      if (alpha < 0.005) continue;
      // trail widens toward head
      c.lineWidth = this.width * (0.15 + 0.85 * t);
       c.strokeStyle = 'hsla(' + this.hue + ',60%,80%,' + alpha + ')';
       c.beginPath();
       c.moveTo(this.trail[i-1].x * dpr, this.trail[i-1].y * dpr);
       c.lineTo(this.trail[i].x * dpr, this.trail[i].y * dpr);
       c.stroke();
     }
    var head = this.trail[len - 1];
    if (head) {
      // bright head point — no circle, just a sharp glowing dot
      var headAlpha = this.opacity * 0.85;
      // colored glow: visible blue/cyan tint
       c.fillStyle = 'hsla(' + this.hue + ',55%,88%,' + headAlpha + ')';
       c.beginPath();
       c.arc(head.x * dpr, head.y * dpr, this.width * 1.2 * dpr, 0, Math.PI * 2);
       c.fill();

       // inner white-hot core
       c.fillStyle = 'hsla(0,0%,100%,' + (headAlpha * 0.75) + ')';
       c.beginPath();
       c.arc(head.x * dpr, head.y * dpr, this.width * 0.5 * dpr, 0, Math.PI * 2);
       c.fill();
     }
   };
 
   function spawnMeteor() {
     if (meteors.length < MAX_METEORS) meteors.push(new Meteor());
   }
 
   var lastTime = performance.now();
 
   function animate(now) {
     var dt = Math.min((now - lastTime) / 1000, 0.05);
     lastTime = now;
     ctx.clearRect(0, 0, canvas.width, canvas.height);
    spawnTimer += dt;
    if (spawnTimer > 0.8 + Math.random() * 1.5) {
      spawnMeteor();
       spawnTimer = 0;
     }
     for (var i = meteors.length - 1; i >= 0; i--) {
       if (!meteors[i].update()) meteors.splice(i, 1);
       else meteors[i].draw(ctx);
     }
     requestAnimationFrame(animate);
   }
 
   setTimeout(spawnMeteor, 500);
   requestAnimationFrame(animate);
 })();
