import { DamageInstance, GameScene } from "@/scenes/GameScene";
import { WeaponDisplay } from "./WeaponDisplay";
import { Weapon } from "./WeaponFunctions/Weapon";
import { Item } from "./GameFunctions/Items/Item";
import { ScalingEffect } from "./Graphics/ScalingEffect";
import { Mandala } from "./Graphics/Mandala";
import { ShieldDisplay } from "./Graphics/ShieldDisplay";
import { DanmakuCharm } from "./GameFunctions/Items/DanmakuCharm";
import { CementEater } from "./GameFunctions/Items/CementEater";
import { BuffDisplay } from "./Graphics/BuffDisplay";
import { Target } from "./Target";
import { StickyTracer } from "./Graphics/StickyTracer";
import { Echolocator } from "./GameFunctions/Items/Echolocator";
import { ItemDisplay } from "./Graphics/ItemDisplay";
import { DamageText } from "./Graphics/DamageText";
import { Notifiable } from "./WeaponFunctions/Receiver";
import { Fidgeter } from "./GameFunctions/Items/Fidgeter";
import { LightningEffect } from "./Graphics/LightningEffect";
import { randomSign } from "./TurretMath";

const ACCELERATION = 350;
const MAX_SPEED = 500;
const FRICTION = 0.7;
const TAPPING_TIMER = 200; // ms


//
//
export interface ShieldSource{
	source: Item;
	amount: number;
	duration: number;
}

export class Player extends Phaser.GameObjects.Container 
implements Notifiable {
	public scene: GameScene;

	// Sprites
	private spriteSize: number;
	private sprite: Phaser.GameObjects.Sprite;
	private inventory: number;
	private tween: Phaser.Tweens.Tween;
	private buffDisp: BuffDisplay;
	public sdp: ShieldDisplay;
	public hpBar: Phaser.GameObjects.Rectangle;
	public rhpBar: Phaser.GameObjects.Rectangle;
	private wpDisp: WeaponDisplay;
	private itDisp: ItemDisplay;
	private hbox: Phaser.GameObjects.Sprite;
	private gfx: Phaser.GameObjects.Graphics;

	// Controls
	private keyboard: any;
	public isTouched: boolean;
	public isTapped: boolean;
	private tappedTimer: number;
	private inputVec: Phaser.Math.Vector2; // Just used for keyboard -> vector
	private touchPos: Phaser.Math.Vector2;
	public velocity: Phaser.Math.Vector2;
	private border: { [key: string]: number };
	private ttText: Phaser.GameObjects.Text;
	private fRad: number = 144;
	private firing: boolean = false;
	private spFiring: boolean = false;
	private cd: number = 0;
	private maxCD: number = 250;
	public curGunAngle: number;


//Spell modifiable variables
	//Items
	public items: Item[] = [];
	public itemKeys: string[];
	public defaultItem: Item;

	// Health Shield Hitboxes
	public radius: number = 100;
	public hitsize: number = 40;
	public shrink: number = 0;
	public baseHP: number = 1000;
	public bonusHP: number = 0;
	public maxHP: number = 1000;
	public health: number = 1000;
	public redHP: number = 0;
	public deferDamage: number = 0;
	public dmgRes: number = 0;
	public dmgCap: number = 1;
	public shieldList: ShieldSource[];
	public pShield: number[] = [0,0];
	public maxShield: number = 0;
	public tShields: ShieldSource[];
	public curIFrames: number = 0;
	public maxIFrames: number = 0;

	//Movement
	public bonusAccel: number = 0;
	public maxAccel: number = ACCELERATION;
	public bonusSpeed: number = 0;
	public maxSpeed: number = MAX_SPEED;
	
	//Item Variables
	public sashed: boolean = false;
	public reactive: boolean = false;
	public danmaku: boolean = false;
	public sticky: number = 0;
	public trackShots: number = 0;
	public dmgTracker: boolean[] = [false,false];
	public bonusGunDamage: number = 0;
	public bonusSpellDamage: number = 0;
	public conversion: number[] = [0,0];
	public tags: string[] = [];
	public smite: number = 0;
	public execute: number = 0;
	public cancelTime: number = 250;
	public distanceElapsed: number = 0;
	public trackedCursor: number[] = [0,0];
	public myMandala: Mandala | null;
	public bankedCasts: number = 0;
	public canResonate: boolean[] = [false,false];
	public lives: number = 1;
	public baseLives: number = 1;
	public eRegenPoint: number = 0;
	public leech: number[] = [0,0,0];
	public staticRegen: number = 0;
	public inhibitor: number = 0;
	public dodge: number = 0;
	public reloadHaste: number = 0;
	public itemBuffStacks: {type: string, amt: number}[] = [
		{type: "Spinach", amt: 0}, {type: "Hi-Power Rounds", amt: 0},
		{type: "Huge Rod", amt: 0}
	];

	private checkShield: boolean = true;

	//loadout 
	public loadout: [Weapon,Weapon,Weapon];
	public activeWeapon: number = 0;
	public spMod: number = 1;

	//other
	public level: number = 0;
	public nextLevel: number = 0;
	public curExp: number = 0;

	//public hp: number[] = [1000,1000];

	public globalTickTimer: number[] = [250,250];
	public nTimer: number[] = [2000,2000];

	constructor(scene: GameScene, x: number, y: number) {
		super(scene, x, y);
		scene.add.existing(this);
		this.scene = scene;

		/* Sprite */
		this.shieldList = [];
		this.spriteSize = 200;

		this.sprite = this.scene.add.sprite(0, 0, "turretbase");
		this.hbox = this.scene.add.sprite(0, 0, "heart");
		this.sprite.setOrigin(0.5, 0.5);
		this.hbox.setOrigin(0.5, 0.5);
		//this.sprite.y += this.spriteSize / 2;
		//this.sprite.setScale(this.spriteSize / this.sprite.width);
		this.add(this.sprite);
		this.add(this.hbox);
		this.refreshHitbox();
		this.itDisp = new ItemDisplay(scene,0,0,this);
		this.add(this.itDisp);
		this.wpDisp = new WeaponDisplay(scene,0,0,this);
		this.add(this.wpDisp);
		this.moveDown(this.itDisp);
		this.moveDown(this.wpDisp);
		this.gfx = this.scene.add.graphics();
		this.add(this.gfx);
		this.gfx.setDepth(15);

		this.ttText = this.scene.addText({
			x: 0,
			y: -160,
			size: 40,
			color: "#FFFFFF",
			text: "",
		});
		this.ttText.setOrigin(0.5,0.5);
		this.add(this.ttText);

		/* Controls */
		if (this.scene.input.keyboard) {
			this.keyboard = this.scene.input.keyboard.addKeys({
				up1: "W",
				down1: "S",
				left1: "A",
				right1: "D",
				up2: "Up",
				down2: "Down",
				left2: "Left",
				right2: "Right",
				scrollback: "Q",
				scrollforward: "E",
				tracer: "T",
				cleartracer: "T",
				canceldeath: "X",
				reload: "R",
			});
			this.scene.input.keyboard
				.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
				.on("down", this.doABarrelRoll, this);
			this.scene.input.keyboard
				.addKey(Phaser.Input.Keyboard.KeyCodes.E)
				.on("down", this.scrollForward, this);
			this.scene.input.keyboard
				.addKey(Phaser.Input.Keyboard.KeyCodes.F)
				.on("down", this.fireSpecial, this);
			this.scene.input.keyboard
				.addKey(Phaser.Input.Keyboard.KeyCodes.F)
				.on("up", this.unFireSpecial, this);
			this.scene.input.keyboard
				.addKey(Phaser.Input.Keyboard.KeyCodes.Q)
				.on("down", this.scrollBackward, this);
			this.scene.input.keyboard
				.addKey(Phaser.Input.Keyboard.KeyCodes.T)
				.on("down", this.toggleTracer, this);
			this.scene.input.keyboard
				.addKey(Phaser.Input.Keyboard.KeyCodes.Y)
				.on("down", this.clearTracer, this);
			this.scene.input.keyboard
				.addKey(Phaser.Input.Keyboard.KeyCodes.X)
				.on("down", this.cancelDeath, this);
			this.scene.input.keyboard
				.addKey(Phaser.Input.Keyboard.KeyCodes.R)
				.on("down", this.forceReload, this);	
		}
		this.isTouched = false;
		this.isTapped = false;
		this.tappedTimer = 0;
		this.inputVec = new Phaser.Math.Vector2(0, 0);
		this.touchPos = new Phaser.Math.Vector2(0, 0);
		this.velocity = new Phaser.Math.Vector2(0, 0);
		this.border = {
			left: -1920,
			right: 1920,
			top: -1080,
			bottom: 1080,
		};

		this.rhpBar = this.scene.add.rectangle(-128,128,256,32,0xff0000,1);
		this.rhpBar.setOrigin(0,0);
		this.add(this.rhpBar);
		this.rhpBar.setVisible(false);

		this.hpBar = this.scene.add.rectangle(-128,128,256,32,0x00ff00,1);
		this.hpBar.setOrigin(0,0);
		this.add(this.hpBar);
		this.hpBar.setVisible(false);

		this.tShields = [];
		this.sdp = new ShieldDisplay(this.scene,0,0,this);
		this.add(this.sdp);

		this.buffDisp = new BuffDisplay(this.scene,0,0,this);
		this.add(this.buffDisp);

		this.sendToBack(this.buffDisp);
		this.sendToBack(this.hpBar);
		this.sendToBack(this.rhpBar);
		
		this.defaultItem = new Item(this.scene,this,"default", -1);
		this.curGunAngle = 0;

		this.danmaku = false;
		/*this.items.push(new StatItem(this.scene,this,"Cast Gun", 1));
		this.items.push(new RuneCircle(this.scene,this,"Rune Circle", 2));
		this.items.push(new SimpleCDItem(this.scene,this,"Cancel Death", 3));
		this.items.push(new StatItem(this.scene,this,"Sticky Bomb", 4));
		this.items.push(new Echolocator(this.scene,this,"Echolocator", 5));
		*/
		this.itDisp.redrawItems();
		this.calcNextLevel();
		this.lives=this.baseLives;

		if(this.scene.masterData.hasAchievement("Beehive Barrier")){
			this.checkShield = false;
		}
	}

	setDefaultLoadout(){
		let a = this.scene.masterData.loadGun(this.scene.masterData.side);
		let b = this.scene.masterData.loadGun(this.scene.masterData.primary);
		let c = this.scene.masterData.loadGun(this.scene.masterData.secondary);
		//console.log("Sidearm: " + a.type);
		//console.log("Primary: " + b.type);
		//console.log("Secondary: " + c.type);
		this.loadout = [
			new Weapon(this.scene, a, this.scene.masterData.side.augs),
			new Weapon(this.scene, b, this.scene.masterData.primary.augs),
			new Weapon(this.scene, c, this.scene.masterData.secondary.augs),
		]
		this.loadout.forEach((wp) => wp.setOwner(this));

	}

	addMandala(){
		this.myMandala = new Mandala(this.scene,0,0,this,"nova",3,1.5,200,4000,0.6);
		this.add(this.myMandala);
		this.sendToBack(this.myMandala);
	}

	fetchLoadout(){
		//this.loadout[0] = new Weapon (this.scene, this.scene.masterData.)
	}

	relayHit(id: number){
		this.loadout.forEach((lw) => {
			if(lw.wp.type == id){
				if(lw.hitTracker[1] > 0){
					//console.log("relaying hit");
					lw.hitTracker[0]++;
					if(lw.hitTracker[0] > lw.hitTracker[1]){
						lw.hitTracker[0] = lw.hitTracker[1];
					}
				}
			}
		})
	}

	upgradeHP(n: number){
		let amt = Math.trunc(n*this.baseHP);
		this.bonusHP += amt;
		this.health += amt;
		this.maxHP = this.baseHP + this.bonusHP;
	}

	upgradeSpeed(n: number){
		this.bonusSpeed += (n*MAX_SPEED);
		this.maxSpeed = MAX_SPEED+this.bonusSpeed;
		this.bonusAccel += (n*ACCELERATION);
		this.maxAccel = ACCELERATION+this.bonusAccel;
	}

	takeHit(n: number){
		if(this.curIFrames > 0){
			this.scene.sound.play("miss", {volume: 1});
			return;
		} else if(this.maxIFrames > 0){
			this.curIFrames = this.maxIFrames;
		}
		//adjust damage prior to stuff like reactive barrier
		if(this.dmgRes != 0){
			n *= (1-this.dmgRes);
		}
		if(this.dmgCap < 1){
			if(n > (this.dmgCap*this.maxHP)){
				n = this.dmgCap*this.maxHP;
			}
		}
		if(this.reactive){
			let rb = this.findItem("Reactive Barrier");
			if(rb.setCooldown()){
				this.reactive = false;
				let lx: DamageInstance[] = [];
				let dmgp = rb.fetchItemData();
				lx.push({amt: dmgp[0]*n, type: "spell", tags: ["spell", "aoe", "applysticky"]});
				if(dmgp[1] > 0){
					lx.push({amt: dmgp[1], type: "gun", tags: ["gun", "aoe", "onhit"]});
				}
				/*
				if(this.conversion > 0){
					lx.push({amt: this.getActiveWeapon().damage*(1+this.bonusGunDamage)*this.conversion, type: "gun", tags: ["gun", "aoe", "onhit"]});
				}*/
				this.scene.simpleExplode(lx,this.x,this.y,400);
				this.scene.addHitEffect(new ScalingEffect(this.scene, this.x, this.y, "barrierboom", 250, Math.random()*360,0,[0.01,6],[0.9,0]));
				this.scene.sound.play("rb", {volume: 0.75});
				this.bankedCasts++;
				return;
			}
		} else {
			this.emit("ouch");
		}
		let cm = this.findItem("Eat Cement");
		if(cm instanceof CementEater){
			if(cm.cement >= 1){
				n*= cm.fetchItemData()[0];
				cm.cement -= 1;
				this.scene.sound.play("cmt", {volume: 0.5});
				this.bankedCasts++;
			}
		}

		let sh = this.findItem("Fidget Spin");
		if(sh instanceof Fidgeter){
			sh.storedHits += n;
		}

		let dsc = 1;
		if(n > 100){
			dsc = 1.5;
		}
		if(n > 250){
			dsc = 2;
		}
		const a1 = Math.random()*Math.PI;
		this.scene.addHitText(new DamageText(this.scene,this.x+(60*Math.cos(a1)),this.y+(60*Math.sin(a1)),"-"+this.smartRound(n), "playerdmg", dsc));
		this.scene.runStats.damageTaken += n;
		if(this.scene.runStats.damageTaken > 20000){
			if(!this.scene.masterData.hasAchievement("Punish Me")){
				this.scene.achScreen.queueAchievement(this.scene.masterData.achieve("Punish Me"));
			}
		}

		if((this.tShields.length > 0) || (this.pShield[0] > 0)){
			this.takeShieldDamage(n);
		} else {
			this.takeDamage(n);
		}
		
	}

	addShield(st: ShieldSource){
		let logged = false;
		this.tShields.forEach((sd) => {
			if(sd.source.key == st.source.key){
				if(st.amount > sd.amount)
				{
					sd.amount = st.amount;
				}
				logged = true;
			}
		});
		if(!logged){
			this.tShields.push(st);
		}

	}

	takeShieldDamage(n: number){
		for(let st = (this.tShields.length-1); st >= 0; st--){
			if(this.tShields[st].amount > 0){
				if(this.tShields[st].amount > n){
					this.tShields[st].amount -= n;
					this.tShields[st].source.deplete(n);
					n = 0;
					return;
				} else {
					this.tShields[st].amount = 0;
					n -= this.tShields[st].amount;
					this.tShields[st].source.deplete(n);
					this.tShields.splice(st,1);
				}
				if(n <= 0){
					return;
				}
			} else {
				this.tShields.splice(st,1);
			}
		}

		if(n > 0){
			if(this.pShield[0] > 0){
				if(this.pShield[0] > n){
					this.pShield[0] -= n
					n = 0;
					return;
				} else {
					this.pShield[0] = 0;
					n -= this.pShield[0];
				}
			}
		}

		if(n > 0){
			this.takeDamage(n);
		}

	}

	takeDamage(n: number){
		let sturdy: boolean = false;
		if((this.sashed) && (n >= this.health)){
			let itm = this.findItem("Focus Sash");
			if((this.health/this.maxHP) > itm.value){
				if(itm.setCooldown()){
					sturdy = true;
					this.bankedCasts++;
				}
			}
		}

		this.health -= n;
		if((this.health <= 0) && sturdy){
			this.health = 1;
			this.health += (0.25*this.maxHP);
			this.scene.sound.play("focussash", {volume: 1});
			this.scene.addHitEffect(new ScalingEffect(this.scene, this.x, this.y, "focusring", 350, Math.random()*360,0,[0.01,8],[0.9,0]));
			this.curIFrames += 1000;
		}

		this.redHP -= n*0.25;
		if(this.redHP <= 0) {
			this.redHP = 0;
		}
		if(this.deferDamage > 0){
			this.redHP += n*this.deferDamage;
			if(this.redHP > (this.maxHP - this.health)){
				this.redHP = this.maxHP - this.health;
			}
		}

		if(this.health <= 0){ 
			this.health = 0;
			this.die();
			//console.log("Current iframes: " + this.curIFrames);
		}
	}

	die(){
		this.scene.die();
	}

	shootDanmaku(x: number, y: number, t: Target){
		if(!this.danmaku){
			return;
		}
		let k = this.findItem("Danmaku Charm");
		if(k instanceof DanmakuCharm){
			k.shoot(x, y, t);
		}
	}

	findItem(key: string): Item {
		for(let p = 0; p < this.items.length; p++){
			if(this.items[p].key == key){
				return this.items[p];
			}
		}
		return this.defaultItem;

	}

	getOwnedItems(): string[]{
		let rt: string[] = [];
		this.items.forEach((it) => {
			rt.push(it.key);
		})
		return rt;
	}

	getUnmaxedItems(): string[]{
		let rt: string[] = [];
		this.items.forEach((it) => {
			if(it.level < it.maxLevel){
				rt.push(it.key);
			}
		})
		return rt;
	}

	gatherShields(): number{
        let tAmount = 0;
        if(this.tShields.length > 0){
            this.tShields.forEach((st) => {
                if(st.amount > 0){
                    tAmount += st.amount;
                }
            });
        } else {
            tAmount = 0;
        }
		return tAmount;
    }


	addScore(n: number){
		this.curExp += n;
		if(this.curExp >= this.nextLevel){
			this.curExp -= this.nextLevel;
			this.calcNextLevel();
			this.buffDisp.updateXP();
			this.scene.openItemShop();
		}
	}

	calcNextLevel(){
		this.nextLevel = Math.trunc(this.level*600)+(300*(Math.pow(1.05,this.level)));
		this.level++;
	}

	cancelDeath(){
		let cd = this.findItem("Cancel Death");
		if(cd.key != "default"){
			if(cd.setCooldown()){
				this.scene.cancelDie();
				let n = 0;
				this.bankedCasts++;
			}
		}
	}

	redrawItems(){
		this.itDisp.redrawItems();
	}

    smartRound(n: number): string{
        let rr = n*100;
        rr = Math.round(rr);
        if((rr % 100) == 0){
            return ""+Math.trunc(rr/100);
        } else if ((rr % 10) == 0) {
            rr = Math.trunc(rr*0.1)/10;
            return ""+(rr);
        } else {
            return (rr/100).toFixed(2);
        }
    }

	updateGlobalTickEvents(){
		let totalregen = 0;
		if((this.lives <= 1) && (this.eRegenPoint > 0)){
			if(this.health < (this.maxHP*this.eRegenPoint)){
				let lxs = (this.globalTickTimer[1]/1000)*0.01*this.maxHP;
				this.health += lxs;
				totalregen += lxs;
			}
			if(this.health > (this.maxHP*this.eRegenPoint)){
				this.health = this.maxHP*this.eRegenPoint;
			}
		}
		if(this.redHP > 0){
			if(this.redHP < (0.025*(this.globalTickTimer[1]/1000)*this.maxHP)){
				this.health += this.redHP;
				totalregen += this.redHP;
				this.redHP = 0;
			} else {
				let lnp = (0.025*(this.globalTickTimer[1]/1000)*this.maxHP);
				this.health += lnp;
				this.redHP -= lnp;
				totalregen += lnp;
			}
			if(this.health >= this.maxHP){
				this.health = this.maxHP;
				this.redHP = 0;
			}
		}

		if(this.staticRegen > 0){
			if(this.health < this.maxHP){
				let regentick = (this.staticRegen*this.maxHP)*(this.globalTickTimer[1]/1000);
				this.health += regentick;
				totalregen += regentick;
			}
			if(this.health >= this.maxHP){
				this.health = this.maxHP;
				this.redHP = 0;
			}
		}
		if(totalregen > 0){
			this.scene.addHitText(new DamageText(this.scene,(this.x-20)+(2*Math.random()*20),(this.y-20)+(2*Math.random()*20),"+"+this.smartRound(totalregen), "heal"));
		}
	}

	getGunPos(): number[]{
		return[];
	}

	getGunAngle(): number{
		return 0;
	}

	update(time: number, delta: number) {
		this.spMod = this.getActiveWeapon().speed;
		this.gfx.clear();
		/*
		this.gfx.fillStyle(0x00FFFF,0.75);
		this.gfx.beginPath();
		this.gfx.slice(0,0,100,0,360,false,0.005);
		this.gfx.closePath();
		this.gfx.fillPath();
		*/

		//this.ttText.setText("Position: " + this.x + ", " + this.y );
		if(this.globalTickTimer[0] > 0){
			this.globalTickTimer[0] -= delta;
			if(this.globalTickTimer[0] <= 0){
				this.updateGlobalTickEvents();
				this.globalTickTimer[0] += this.globalTickTimer[1];
			}
		}

		/*
		if(this.nTimer[0] > 0){
			this.nTimer[0] -= delta;
			if(this.nTimer[0] <= 0){
				this.scene.addHitEffect(new LightningEffect(this.scene, this.x, this.y, [this.x+(randomSign()*(250+Math.random()*500)), this.y+(randomSign()*(250+Math.random()*500))]));
				this.nTimer[0] = this.nTimer[1];
			}
		}
		*/

		if(this.curIFrames > 0){
			this.curIFrames -= delta;
			this.sprite.setAlpha(0.35);
			if(this.curIFrames <= 0) {
				this.curIFrames = 0;
				this.sprite.setAlpha(1);
			}
		}

		this.updateHPDisplay();
		this.buffDisp.update(time, delta);

        const pointer = this.scene.input.activePointer;
        const worldX = this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y).x;
        const worldY = this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y).y;
		this.trackedCursor = [worldX, worldY];
		this.curGunAngle = Math.atan2((worldY-this.y),(worldX-this.x));
		this.wpDisp.update(time,delta,this.curGunAngle);
		// Movement
		this.handleInput();

		if(this.cd > 0){
			this.cd -= delta;
			if(this.cd <= 0){
				this.cd = 0;
			}
		}
		if((this.loadout.length > 0)) {
			this.loadout[this.activeWeapon].update(time,delta);
		}
		if(this.firing) {
			this.scene.handler.fire(this.curGunAngle,this.getActiveWeapon());
		}

		if(this.spFiring) {
			this.scene.handler.fireSpecial(this.curGunAngle,this.getActiveWeapon());
		}

		this.scene.handler.checkBursts(time, delta, this.curGunAngle, this.getActiveWeapon());

		this.inputVec.limit(1);
		// this.inputVec.normalize();
		this.inputVec.scale(this.maxAccel);
		//console.log("Speed modifier: " + this.spMod);

		if(!((this.inputVec.x == 0) && (this.inputVec.y == 0))){
			this.sprite.setAngle((180/Math.PI)*Math.atan2(this.inputVec.y,this.inputVec.x));
		}

		if (this.isTapped) {
			this.tappedTimer -= delta;
			if (this.tappedTimer <= 0) {
				this.isTapped = false;
			}
		} else {
			this.velocity.scale(FRICTION);
			this.velocity.add(this.inputVec);
			this.velocity.limit(this.maxSpeed);
		}
		let xr = this.x;
		let yr = this.y;

		this.x += (this.velocity.x*this.spMod * delta) / 1000;
		this.y += (this.velocity.y*this.spMod * delta) / 1000;

		this.distanceElapsed = Math.abs(Math.sqrt(Math.pow(this.x-xr, 2)+Math.pow(this.y-yr, 2)));

		this.updateItems(time,delta);
		if(this.myMandala != null){
			this.myMandala.update(time, delta);
		}

		this.itDisp.update();

		this.sdp.draw();
		this.trackShots = 0;
		// Border collision
		this.checkBounds();

		// Animation (Change to this.sprite.setScale if needed)
		const squish = 1.0 + 0.02 * Math.sin((6 * time) / 1000);
		const hsquish = (1-this.shrink) + (0.02 * Math.sin((18 * time) / 1000));
		this.sprite.setScale(squish, 1.0);
		this.hbox.setScale(1-this.shrink,hsquish);

		if(this.checkShield){
			if(this.gatherShields() > this.maxHP){
				if(!this.scene.masterData.hasAchievement("Beehive Barrier")){
					this.scene.achScreen.queueAchievement(this.scene.masterData.achieve("Beehive Barrier"));
					this.checkShield = false;
				}
			}
		}

	}

	updateHPDisplay(){
		if(this.health >= this.maxHP){
			this.hpBar.setVisible(false);
		} else {
			this.hpBar.setVisible(true);
			this.hpBar.setScale(this.health/this.maxHP,1);
			
		}

		if(this.redHP <= 0){
			this.rhpBar.setVisible(false);
		} else {
			this.rhpBar.setVisible(true);
			this.rhpBar.setScale((this.health+this.redHP)/this.maxHP,1);
		}

		let percent = this.health/this.maxHP;

		if(percent < 0.25){
			this.hpBar.fillColor = 0x962D00;
		} else if (percent < 0.5){
			this.hpBar.fillColor = 0xFF8C00;
		} else if (percent < 0.75){
			this.hpBar.fillColor = 0xFFF200;
		} else {
			this.hpBar.fillColor = 0x00FF00;
		}
	}

	updateItems(t:number, d:number){
		if(this.leech[0] > 0){
			let lh = this.findItem("Mandrake");
			if(lh.key != "default"){
				if(this.health < this.maxHP){
					if(lh.setCooldown()){
						let lm = 0;
						if(this.leech[0] > this.leech[1]){
							lm = Math.trunc(this.leech[1]);
							this.health += lm;
						} else {
							lm = Math.trunc(this.leech[0]);
							this.health += lm;
						}
						this.scene.addHitText(new DamageText(this.scene,(this.x-20)+(2*Math.random()*20),(this.y-20)+(2*Math.random()*20),"+"+lm, "heal"));
						this.leech[0] = 0;
						if(this.health > this.maxHP){
							this.health = this.maxHP;
						}
					}
				}

			}
		}
		if(this.items.length > 0){
			this.items.forEach((i)=>{
				i.update(t,d);
			})
		}
	}

	refreshHitbox(){
		this.hbox.setScale(1-this.shrink);
	}

	forceReload(){
		this.loadout[this.activeWeapon].startReload();
	}

	addSticky(t: Target){
		if(this.findItem("Sticky Bomb").key != "default"){

		}
		let dmgn = [(this.sticky*(1+this.bonusSpellDamage)),0];
		if(this.getConversionDamage() > 0){
			dmgn[1] = this.getConversionDamage();
		}
		this.scene.addHitEffect(new StickyTracer(this.scene,0,0,dmgn,t));
	}

	getConversionDamage(adjust: boolean = true): number{
		if((this.conversion[0] <= 0) && (this.conversion[1] <= 0)){
			return 0;
		}
		let percent = this.conversion[1]*this.getActiveWeapon().damage;
		if(percent > 350) {
			percent = 350;
		}
		if(adjust){
			percent *= (1+this.bonusGunDamage);
		}
		return this.conversion[0]+percent;
	}

	resonate(tp: string){
		let p = this.findItem("Echolocator");
		//console.log(p.key);
		if(p instanceof Echolocator){
			p.resonate(tp);
		}
	}

	notify(type: string, amt: number){
		switch(type){
			case "dmgres": {
				this.dmgRes += amt;
				break;
			} default: {
				break;
			}
		}

	}

	scrollForward(){
		this.scene.runStats.gunSwaps = 1;
		this.loadout[this.activeWeapon].reset();
		//console.log("Bursts: " + this.loadout[this.activeWeapon].bursts);
		this.activeWeapon++;
		if(this.activeWeapon > 2){
			this.activeWeapon = 0;
		}
		//console.log("Bursts on Swap: " + this.loadout[this.activeWeapon].bursts);
		if(this.loadout[this.activeWeapon].loadTime > 0){
			this.scene.sound.play("start_reload", {volume:0.75});	
		}
		this.loadout[this.activeWeapon].switchTo();

		this.scene.refreshGUI();
	}

	scrollBackward(){
		this.scene.runStats.gunSwaps = 1;
		this.loadout[this.activeWeapon].reset();
		//console.log("Bursts: " + this.loadout[this.activeWeapon].bursts);
		this.activeWeapon--;
		if(this.activeWeapon < 0){
			this.activeWeapon = 2;
		}
		//console.log("Bursts on Swap: " + this.loadout[this.activeWeapon].bursts);
		if(this.loadout[this.activeWeapon].loadTime > 0){
			this.scene.sound.play("start_reload", {volume:0.75});	
		}
		this.loadout[this.activeWeapon].switchTo();

		this.scene.refreshGUI();
	}

	checkBounds() {
		if (this.x < this.border.left) {
			this.x = this.border.left;
		}
		if (this.x > this.border.right) {
			this.x = this.border.right;
		}
		if (this.y < this.border.top) {
			this.y = this.border.top;
		}
		if (this.y > this.border.bottom) {
			this.y = this.border.bottom;
		}
	}

	handleInput() {
		this.inputVec.reset();

		// Keyboard input to vector
		if (!this.isTouched) {
			if (this.keyboard) {
				this.inputVec.x =
					(this.keyboard.left1.isDown || this.keyboard.left2.isDown ? -1 : 0) +
					(this.keyboard.right1.isDown || this.keyboard.right2.isDown ? 1 : 0);
				this.inputVec.y =
					(this.keyboard.up1.isDown || this.keyboard.up2.isDown ? -1 : 0) +
					(this.keyboard.down1.isDown || this.keyboard.down2.isDown ? 1 : 0);
			}
		}
		// Touch to input vector
		else {
			this.inputVec.copy(this.touchPos);
			this.inputVec.x -= this.x;
			this.inputVec.y -= this.y; // If needed, add offset so finger doesn't block, see TW.
			// if (this.inputVec.length() < 8) {
			// this.inputVec.reset();
			// }
			this.inputVec.scale(1 / 50);
		}
	}

	touchStart(x: number, y: number) {
		this.isTouched = true;
		this.isTapped = false;
		this.touchPos.x = x;
		this.touchPos.y = y;

		if (this.touchInsideBody(x, y)) {
			this.isTapped = true;
			this.tappedTimer = TAPPING_TIMER;
		}
	}

	touchDrag(x: number, y: number) {
		this.touchPos.x = x;
		this.touchPos.y = y;

		if (this.isTapped && !this.touchInsideBody(x, y)) {
			this.isTapped = false;
		}
	}

	touchEnd(x: number, y: number) {
		if (this.isTapped && this.tappedTimer > 0) {
			this.emit("action");
		}

		this.isTouched = false;
		this.isTapped = false;
	}

	touchInsideBody(x: number, y: number) {
		return (
			Phaser.Math.Distance.Between(this.x, this.y, x, y) <
			this.spriteSize
		);
	}

	toggleTracer(){
		this.scene.toggleTracer();
	}

	clearTracer(){
		this.scene.clearTracers();
	}

	fire(){
		this.firing = true;
	}

	unfire(){
		this.firing = false;
	}

	fireSpecial(){
		this.spFiring = true;
	}
	unFireSpecial(){
		this.spFiring = false;
	}

	fetchItemBuffStacks(key: string): number{
		let n = -1;
		this.itemBuffStacks.forEach((it) => {
			if(it.type == key){
				n = it.amt;
			}
		})
		if(n == -1){
			console.log("Searched for invalid permabuff item! - " + key);
		}
		return n;
	}

	logItemBuffStacks(key: string, n: number){
		let found = false;
		this.itemBuffStacks.forEach((it) => {
			if(it.type == key){
				it.amt += n;
				found = true;
			}
		})
		if(!found){
			console.log("Tried to log invalid permabuff item! - " + key);
		}
	}

	getActiveWeapon(): Weapon{
		return this.loadout[this.activeWeapon];
	}

	renderWeapon(){

	}

	doABarrelRoll() {
		if (!this.tween || !this.tween.isActive()) {
			this.tween = this.scene.tweens.add({
				targets: this.sprite,
				scaleX: {
					from: this.sprite.scaleX,
					to: -this.sprite.scaleX,
					ease: "Cubic.InOut",
				},
				duration: 300,
				yoyo: true,
			});
		}
	}
}
