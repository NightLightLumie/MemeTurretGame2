import { BaseScene } from "@/scenes/BaseScene";
import { Player } from "@/components/Player";
import { UI } from "@/components/Graphics/UI";
import { Bullet } from "@/components/WeaponFunctions/Bullet";
import { LineSegment } from "@/components/WeaponFunctions/LineSegment";
import { Effect } from "@/components/Graphics/Effect";
import { Target } from "@/components/Target";
import { Thug } from "@/components/Enemies/Thug";
import { WeaponOperator } from "@/components/WeaponFunctions/WeaponOperator";
import { GunUI } from "@/components/WeaponFunctions/GunUI";
import { GlobalVariables } from "@/components/GlobalVariables";
import { Tracer } from "@/components/WeaponFunctions/Tracer";
import { DotTracker } from "@/components/WeaponFunctions/DotTracker";
import { TileChecker } from "@/components/TileChecker";
import { LevelParser } from "@/components/GameFunctions/LevelParser";
import { Levels } from "@/components/GameFunctions/Levels";
import { Music } from "@/components/Music";
import { MusicKey } from "@/components/MusicData";
import { NextSceneButton } from "@/components/Buttons/NextSceneButton";
import { EnemyBullet } from "@/components/EnemyBullet";
import { Ufo } from "@/components/Enemies/Ufo";
import { Missile } from "@/components/WeaponFunctions/Missile";
import { TextEffect } from "@/components/Graphics/TextEffect";
import { Weapon } from "@/components/WeaponFunctions/Weapon";
import { StickyTracer } from "@/components/Graphics/StickyTracer";
import { ScalingEffect } from "@/components/Graphics/ScalingEffect";
import { ItemShop } from "@/components/GameFunctions/ItemShop";
import { FlashScreen } from "@/components/Graphics/FlashScreen";
import { PlayerObject } from "@/components/PlayerObject";
import { GreenThug } from "@/components/Enemies/GreenThug";
import { Carrier } from "@/components/Enemies/Carrier";
import { GreenUfo } from "@/components/Enemies/GreenUfo";
import { AnnouncePanel } from "@/components/Graphics/AnnouncePanel";

export interface DamageInstance{
	amt: number;
	type: string;
	tags: string[];
}

export class GameScene extends BaseScene {
	private background: Phaser.GameObjects.Image;
	private endScreen: Phaser.GameObjects.Image;
	public player: Player;
	private ui: UI;

	private pID: number = -999999999;
	private tID: number = -999999999;
	private tyText:Phaser.GameObjects.Text;

	private UI: Phaser.GameObjects.Container;
	private pDisp: Phaser.GameObjects.Container;
	private ebDisp: Phaser.GameObjects.Container;
	private bDisp: Phaser.GameObjects.Container;
	private tDisp: Phaser.GameObjects.Container;
	private ftDisp: Phaser.GameObjects.Container;
	private eDisp: Phaser.GameObjects.Container;
	private fDisp: Phaser.GameObjects.Container;
	private grDisp: Phaser.GameObjects.Container;
	private txtDisp: Phaser.GameObjects.Container;

	private dotter: Phaser.GameObjects.Graphics;

	private tracers: Phaser.GameObjects.Container;

	public handler: WeaponOperator;

	private bList: Bullet[];
	private eBulletList: EnemyBullet[];
	private tList: Target[];
	private playerEffects: Effect[];
	private playerProjectiles: PlayerObject[];
	private hitEffects: Effect[];
	private partEffects: Effect[];
	private tracerList: Tracer[];
	public globalDamage: number[];

	public cLevel: Levels;

	private dotList: DotTracker[];

	private gUI: GunUI;

	private sCD: number = 500;
	public masterData: GlobalVariables;
	public curMusicIndex: number = 0;

	public tracing: boolean = false;
	public boundary: [number,number,number,number] = [-5000,5000,-5000,5000];
	private division: [number,number] = [250,250];
	private chunks: TileChecker;
	private paused: boolean = false;
	private upgrading: boolean = false;
	private morder: number = 0;
	private dead: boolean = false;
	public dbTimer: number[] = [0,0];
	private dbScreen: Phaser.GameObjects.Rectangle;
	private shopShader: Phaser.GameObjects.Rectangle;
	private fScreen: FlashScreen;
	private eTimer: number[] = [1000,1000];
	private ended: boolean = false;
	private zoom: number[] = [0.5,0.5];
	private shopping: boolean;
	public enemyCap: number = 600;
	public score: number = 0;
	public difficulty: number = 0;
	public closestTarget: Target | null;
	public closestDist: number = 999999;
	public initShopTimer: number;
	public expScale: number = 2;
	public myShop: ItemShop;
	private musicList: Phaser.Sound.WebAudioSound[];
	private queuedMusic: MusicKey;
	private musicVolume: number = 0.6;
	public curWave: number = 0;
	public tempBoxes: number[] = [];;
	private superPause: boolean = false;
	private pScreen: Phaser.GameObjects.Image;
	private storedVolume: number;
	public runStats: {
		score: number,
		widgets: number,
		money: number,
		lootboxes: number,

		damageTaken: number,
		gunSwaps: number,

		enemiesKilled: number,
		UFOKills: number,
		planeKills: number,
		bossKills: number,

		cancelDeathChain: number,
		medkits: number,
		maxWave: number,
	}
	public achScreen: AnnouncePanel;

	private nextButton: NextSceneButton;

	private ls: LineSegment;

	constructor() {
		super({ key: "GameScene" });
	}

	init(data: { gameData: GlobalVariables; })
	{
		console.log('init, data');
		this.masterData = data.gameData;
		if(this.input.keyboard){
			this.input.keyboard
				.addKey(Phaser.Input.Keyboard.KeyCodes.P)
				.on("down", this.forcePause, this);
		}
	}

	create(): void {
		this.input.setDefaultCursor('url(assets/images/ui/reticle.png) 32 32, default');
		this.fade(false, 200, 0x000000);
		this.resetVariables();
		this.musicList = [];
		this.musicList.push(new Music(this,"m_lv1",{volume: this.musicVolume}));
		this.musicList[0].setSeek(0);
		this.musicList[0].play();

		this.background = this.add.image(0, 0, "tempbkg");
		this.background.setOrigin(0.5,0.5);
		this.background.setScale(4);
		this.background.setDepth(-100);

		this.achScreen = new AnnouncePanel(this,0,0,1/this.zoom[0]);
		this.add.existing(this.achScreen);
		this.achScreen.setDepth(998);

		this.endScreen = this.add.image(0, 0, "rip");
		this.endScreen.setOrigin(0.5,0.5);
		this.endScreen.setScale(2);
		this.endScreen.setDepth(100);
		this.endScreen.setAlpha(0);

		this.dbScreen = this.add.rectangle(0,0,2120,1280,0xff0000,1);
		this.dbScreen.setOrigin(0.5,0.5);
		this.dbScreen.setScale(2);
		this.add.existing(this.dbScreen);
		this.dbScreen.setVisible(false);
		this.dbScreen.setDepth(99);

		this.shopShader = this.add.rectangle(0,0,2120,1280,0x000000,1);
		this.shopShader.setOrigin(0.5,0.5);
		this.shopShader.setScale(2);
		this.add.existing(this.shopShader);
		this.shopShader.setVisible(false);
		this.shopShader.setDepth(49);

		this.fScreen = new FlashScreen(this,0,0);
		this.add.existing(this.fScreen);
		this.fScreen.setDepth(100);

		this.pScreen = this.add.image(0,0,"pscreen");
		this.add.existing(this.pScreen);
		this.pScreen.setScale(4);
		this.pScreen.setDepth(999);
		this.pScreen.setVisible(false);

		this.cameras.main.setBounds(-5000,-5000,10000,10000);
		this.cameras.main.setZoom(this.zoom[0],this.zoom[1]);
		this.cameras.main.setPosition(0,0);
		this.chunks = new TileChecker([-6200,6200], [-6200,6200],[250,250]);

		this.tyText = this.addText({
			x: 0,
			y: -160,
			size: 40,
			color: "#FFFFFF",
			text: "",
		});
		this.tyText.setOrigin(0.5,0.5);
		//this.tyText.setScrollFactor(0);

		//MUST BE IN THIS ORDER
		this.player = new Player(this, this.CX, this.CY);
		this.handler = new WeaponOperator(this.player);
		this.player.setDefaultLoadout();

		this.gUI = new GunUI(this,this.player.x,this.player.y, [-1358, -860]);
		this.gUI.setScale(1.5);
		this.add.existing(this.gUI);
		this.gUI.setDepth(20);

		this.myShop = new ItemShop(this,0,0);
		this.add.existing(this.myShop);
		this.myShop.setDepth(50);
		this.myShop.hide();


		this.player.setDepth(10);
		this.player.on("action", () => {
			this.player.doABarrelRoll();
		});
		this.cameras.main.startFollow(this.player);

		//arrays
		this.bList = [];
		this.eBulletList = [];
		this.tList = [];
		this.playerProjectiles = [];
		this.hitEffects = [];
		this.partEffects = [];
		this.playerEffects = [];

		this.dotList = [];
		this.tracerList = [];


		this.globalDamage = [];





		this.UI = new Phaser.GameObjects.Container(this,0,0); // display layer for UI
		this.add.existing(this.UI);
		this.UI.setDepth(16);

		this.ebDisp = new Phaser.GameObjects.Container(this,0,0); // display layer for enemy bullets
		this.add.existing(this.ebDisp);
		this.ebDisp.setDepth(15);

		this.txtDisp = new Phaser.GameObjects.Container(this,0,0); // display layer for damage and heal text
		this.add.existing(this.txtDisp);
		this.txtDisp.setDepth(13);

		this.pDisp = new Phaser.GameObjects.Container(this,0,0); // display layer for player
		this.add.existing(this.pDisp);
		this.pDisp.setDepth(12);

		this.eDisp = new Phaser.GameObjects.Container(this,0,0); // display layer for effects
		this.add.existing(this.eDisp);
		this.eDisp.setDepth(10);

		this.bDisp = new Phaser.GameObjects.Container(this,0,0); // display layer for bullets
		this.add.existing(this.bDisp);
		this.bDisp.setDepth(9);

		this.ftDisp = new Phaser.GameObjects.Container(this,0,0); // display layer for flying enemies
		this.add.existing(this.ftDisp);
		this.ftDisp.setDepth(8);

		this.tDisp = new Phaser.GameObjects.Container(this,0,0); // display layer for enemies
		this.add.existing(this.tDisp);
		this.tDisp.setDepth(7);

		this.fDisp = new Phaser.GameObjects.Container(this,0,0); // display layer for enemy fragments
		this.add.existing(this.fDisp);
		this.fDisp.setDepth(6);

		this.grDisp = new Phaser.GameObjects.Container(this,0,0); // display layer for ground effects
		this.add.existing(this.grDisp);
		this.grDisp.setDepth(5);

		this.initiateTestObjects();


		/*
		this.dotter.beginPath();
		this.dotter.slice(0,0,10,0,360,false,0.005);
		this.dotter.closePath();
		this.dotter.fillPath();
		*/
		this.ui = new UI(this);

		this.initTouchControls();
		this.cLevel = new Levels(this);
		this.cLevel.load(0);
		
		this.nextButton = new NextSceneButton(this,0,0);
		this.nextButton.setScale(2,2);
		this.nextButton.setDepth(300);
		this.nextButton.hide();

	}

	resetVariables(){
		super.resetVariables();
		this.pID = -999999999;
		this.tID = -999999999;
		this.tracing = false;
		this.paused = false;
		this.dead = false;
		this.eTimer = [1000,1000];
		this.zoom = [0.5,0.5];
		this.enemyCap = 600;
		this.score = 0;
		this.curMusicIndex = 0;
		this.morder = 0;
		this.difficulty = 0;
		this.initShopTimer = 100;
		this.shopping = false;
		this.expScale = 2;
		this.dbTimer = [250,250];
		this.queuedMusic = "m_lv1";
		this.musicVolume = 0.7;
		this.curWave = 0;
		this.tempBoxes = [];
		this.superPause = false;
		this.storedVolume = 0;

		this.runStats = {
			score: 0,
			widgets: 0,
			money: 0,
			lootboxes: 0,

			damageTaken: 0,
			gunSwaps: 0,

			enemiesKilled: 0,
			UFOKills: 0,
			planeKills: 0,
			bossKills: 0,
	
			cancelDeathChain: 0,
			medkits: 0,
			maxWave: 0,
		}
	}

	initiateTestObjects(){

		this.ls = new LineSegment(this,9989,9988,9999,9998);
		this.ls.setDepth(14);

		this.tracers = new Phaser.GameObjects.Container(this,0,0);
		this.add.existing(this.tracers);
		this.tracers.setDepth(11);

		this.dotter = this.add.graphics();
		this.dotter.fillStyle(0xFF8080,0.85);
		this.add.existing(this.dotter);
		this.dotter.setDepth(15);
		/*
		let ttt = new Thug(this,-800,600);
		this.tDisp.add(ttt);
		this.tList.push(ttt);

		let ttn = new Thug(this,1000,1000);
		this.tDisp.add(ttn);
		this.tList.push(ttn);
		*/
	}

	die(){
		this.dead = true;
		this.paused = true;
		this.endScreen.setPosition(this.player.x,this.player.y);
		this.dbScreen.setPosition(this.player.x,this.player.y);
		this.dbScreen.setVisible(true);
		this.sound.play("turret_dead", {volume: 0.5});
	}

	revive(){
		this.dbScreen.setVisible(false);
		this.dbScreen.setAlpha(1);
		this.dead = false;
		this.paused = false;
		this.eTimer[0] = this.eTimer[1];
		this.dbTimer[0] = this.dbTimer[1];
		this.player.health = this.player.maxHP;
		this.player.lives--;
		this.sound.play("revive", {volume: 0.5});
		if(this.player.lives >= this.player.baseLives){
			this.masterData.globalTotals.revives += 1;
			if(this.masterData.globalTotals.revives >= 13){
				if(!this.masterData.hasAchievement("Suzaku")){
					this.achScreen.queueAchievement(this.masterData.achieve("Suzaku"));
				}
			}
		}
	}
	
	cancelDie(): boolean {
		if((this.dbTimer[0] > 0) && (this.dbTimer[0] < this.dbTimer[1])){
			this.dbScreen.setVisible(false);
			this.dbScreen.setAlpha(1);
			this.dead = false;
			this.paused = false;
			this.eTimer[0] = this.eTimer[1];
			this.dbTimer[0] = this.dbTimer[1];
			this.player.curIFrames += 5000;
			this.addHitEffect(new ScalingEffect(this,this.player.x,this.player.y,"superforce",500,0,0,[0,6],[1,0], "follow"));
			this.player.health = 1;
			this.sound.play("megacancel", {volume:0.5});
			this.runStats.cancelDeathChain += 1;
			if(this.runStats.cancelDeathChain >= 3){
				if(!this.masterData.hasAchievement("Touhou Reflexes")){
					this.achScreen.queueAchievement(this.masterData.achieve("Touhou Reflexes"));
				}
			}
			return true;
		} else {
			this.player.curIFrames += 250;
			this.sound.play("cancelfail", {volume:0.25});
			this.addHitEffect(new ScalingEffect(this,this.player.x,this.player.y,"superforce",250,0,0,[3,1],[0.5,0], "follow"));
			this.runStats.cancelDeathChain = 0;
			return false;
		}

	}

	swapToDeathScreen(){
		this.dbScreen.setVisible(false);
		this.dbScreen.setAlpha(0);
		this.swapMusic("m_gameover");
		this.sound.play("darksouls", {volume:0.5});
		this.nextButton.setPosition(this.player.x, this.player.y + 600);
		this.nextButton.veil();
	}

	update(time: number, delta: number) {
		const pointer = this.input.activePointer;

		const worldX = this.cameras.main.getWorldPoint(pointer.x, pointer.y).x;
 		const worldY = this.cameras.main.getWorldPoint(pointer.x, pointer.y).y;
		
		if(this.superPause){
			return;
		}
		this.achScreen.update(time, delta);
		this.achScreen.setPosition(this.player.x, this.player.y);
		this.fScreen.update(time, delta);
		if(this.musicList[0] != null){
			if(this.musicList[0] instanceof Music){
				this.musicList[0].updateFades(delta);
				if(this.musicList[0].toSwap){
					this.musicList[0] = new Music(this,this.queuedMusic, {volume: 0});
					this.musicList[0].setSeek(0);
					if(this.musicList[0] instanceof Music){
						this.musicList[0].startFade("in", 2000, this.musicVolume);
					}
					this.musicList[0].play();

				}
			}
		}
		if(this.dead){
			if(this.dbTimer[0] > 0){
				this.dbTimer[0] -= delta;
				this.ui.update(time,delta);
				if(this.dbTimer[0] <= 0){
					if(this.player.lives > 1){
						this.revive();
					} else {
						if(this.curWave <= 0){
							if(!this.masterData.hasAchievement("Having a Bad Time")){
								this.achScreen.queueAchievement(this.masterData.achieve("Having a Bad Time"));
							}
						}
						if(this.tempBoxes.length >= 20){
							if(!this.masterData.hasAchievement("Biblical Greed")){
								this.achScreen.queueAchievement(this.masterData.achieve("Biblical Greed"));
							}
						}
						this.dbTimer[0] = 0;
						this.swapToDeathScreen();
						this.input.setDefaultCursor('default');
					}
				} else {
					this.dbScreen.setAlpha(this.dbTimer[0]/this.dbTimer[1]);
				}
			} else if (this.eTimer[0] > 0){
				this.eTimer[0] -= delta;
				if(this.eTimer[0] <= 0){
					this.eTimer[0] = 0;
					this.endScreen.setAlpha(1);
					this.nextButton.unveil();
				} else {
					this.endScreen.setAlpha(1-(this.eTimer[0]/this.eTimer[1]));
				}
			}
		} else {
			if(this.shopping){
				this.ui.update(time,delta);
				if(this.myShop.dropping){
					this.myShop.updateDrop(time, delta);
				} else {
					this.myShop.update(time, delta);
					if(!this.myShop.isOpen){
						this.unShop();
					}
				}
			}
		}
		if(!this.paused){
			if(this.initShopTimer > 0){
				this.initShopTimer -= delta;
				if(this.initShopTimer <= 0){
					this.openItemShop();
				}
			}
			//this.tyText.setPosition(worldX,worldY+80);
			//this.tyText.setText("Pointer: " + worldX + ", " + worldY);
			this.player.update(time, delta);
			this.ls.hitCheck(this.player);
			this.ls.update(time,delta);
			this.cLevel.update(time,delta);
			this.updateTargets(time,delta);
			this.updateBullets(time,delta);
			this.updateEffects(time,delta);
			this.unstackEnemies();
			this.gUI.update(time,delta);
			this.ui.update(time,delta);
			this.sounds = [];
		}
		this.achScreen.setPosition(this.player.x, this.player.y);
	}

	openItemShop(){
		this.paused = true;
		this.fScreen.flash(500,0xFFFFFF,1,this.player.x, this.player.y);
		this.sound.play("shoptime", {volume: 0.5});
		this.myShop.open();
		this.shopping = true;
		this.shopShader.setPosition(this.player.x, this.player.y);
		this.shopShader.setAlpha(0.75);
		this.shopShader.setVisible(true);
	}

	unShop(){
		this.shopping = false;
		this.paused = false;
	}

	closeShopBackdrop(){
		this.fScreen.flash(500,0xFFFFFF,1,this.player.x,this.player.y);
		this.shopShader.setVisible(false);
	}

	spawnEnemies(num:number = 2, cmd:string = "x", etype:string = "thug", difficulty:number = 0): boolean{
		if(this.tList.length > this.enemyCap) {
			//console.log("LEN: " + this.tList.length);
			//this.sCD = 500;
			return false;
		} else {
			for(let nm = 0; nm < num; nm++){
				this.createEnemyFromList(cmd, etype,difficulty);
			}
			return true;
		}
	}

	spawnBoss(type: string, cmd: string, dist: number){
		let npos = [0,0];
		let a = Math.random()*2*Math.PI;
		switch(cmd){
			case "rel":{
				npos = [this.player.x+dist*Math.cos(a), this.player.y+dist*Math.sin(a)];
				break;
			} case "far": {
				let a1 = Math.atan2(0-this.player.y, 0-this.player.x);
				a1 += ((-1*Math.PI/16)+(Math.random()*(-1*Math.PI/8)));
				npos = [this.player.x+dist*Math.cos(a1), this.player.y+dist*Math.sin(a1)];
				break;
			} case "abs": {
				npos = [dist*Math.cos(a), dist*Math.sin(a)];	
				break;
			} default: {
				npos = [0,0];
				break;
			}
		}
		switch(type){
			case "carrier":{
				this.sound.play("bossannounce", {volume: 0.5});
				let tn = new Carrier(this,npos[0],npos[1]);
				this.tDisp.add(tn);
				this.tDisp.bringToTop(tn);
				this.tList.push(tn);
				break;
			} default: {
				break;
			}
		}
	}

	announceWave(){
		this.sound.play("vineboom", { volume: 0.4 });
		this.curWave++;
		this.addPlayerEffect(new TextEffect(this,this.player.x,this.player.y,"Next Wave! Enemies become stronger!", "red", 140, true, "white", 1800, 50, 4, 0));
	}

	logKill(tags: string[]){
		this.runStats.enemiesKilled += 1;
		if(tags.includes("boss")){
			this.runStats.bossKills += 1;
			if(this.runStats.bossKills <= 1){
				if(!this.masterData.hasAchievement("Unionized")){
					console.log("Adding achievement: Unionized");
					this.achScreen.queueAchievement(this.masterData.achieve("Unionized"));
				}
				if(this.player.items.length <= 0){
					if(!this.masterData.hasAchievement("Minimalist")){
						console.log("Adding achievement: Minimalist");
						this.achScreen.queueAchievement(this.masterData.achieve("Minimalist"));
					}
				}
				if(this.runStats.gunSwaps <= 0){
					if(!this.masterData.hasAchievement("Broken Keyboard")){
						console.log("Adding achievement: Broken Keyboard");
						this.achScreen.queueAchievement(this.masterData.achieve("Broken Keyboard"));
					}
				}

			}
		}
		if(tags.includes("ufo")){
			this.runStats.UFOKills += 1;
			if(this.runStats.UFOKills > 1000){
				if(!this.masterData.hasAchievement("Skeptic")){
					console.log("Adding achievement: Skeptic");
					this.achScreen.queueAchievement(this.masterData.achieve("Skeptic"));
				}
			}
		}
	}

	addGroundEnemy(t: Target){
		this.tDisp.add(t);
		this.tList.push(t);
	}

	addAirEnemy(t: Target){
		this.ftDisp.add(t);
		this.tList.push(t);
	}

	createEnemyFromList(cmd: string, etype: string = "thug", difficulty: number = 0){
		let aa = 0;
		let rx = 0;
		let xx = 0;
		let yy = 0;
		switch(cmd){
			case "x": {
				rx = Math.random();
				if (rx < 0.5) {
					rx = -1;
				} else {
					rx = 1;
				}
				xx = rx*4500;
				yy = -3000+(Math.random()*6000);
				break;
			} case "xx": {
				rx = Math.random();
				if (rx < 0.5) {
					rx = -1;
				} else {
					rx = 1;
				}
				xx = this.player.x+(rx*2420);
				yy = this.player.y+(-1580+(Math.random()*3160));
				break;
			} case "r": {
				aa = Math.random()*2*Math.PI;
				xx = Math.cos(aa)*4542;
				yy = Math.sin(aa)*4542;
				break;
			}
		}

		switch(etype){
			case "thug": {
				let tn = new Thug(this, xx, yy, cmd);
				this.tDisp.add(tn);
				this.tList.push(tn);
				break;
			} case "ufo": {
				let tu = new Ufo(this,xx,yy);
				this.ftDisp.add(tu);
				this.tList.push(tu);
				break;
			} case "greenthug": {
				let tn = new GreenThug(this, xx, yy, cmd);
				this.tDisp.add(tn);
				this.tList.push(tn);
				break;
			} case "greenufo": {
				let tu = new GreenUfo(this,xx,yy);
				this.ftDisp.add(tu);
				this.tList.push(tu);
				break;
			} default: {
				break;
			}
		}
	}

	checkEnemies(): boolean{
		if(this.tList.length <= 0){
			return true;
		} else {
			return false;
		}
	}

	refreshGUI(){
		this.gUI.refresh();
	}
	
	queueGlobalDamage(n: number){
		this.globalDamage.push(n);
	}

	updateTargets(t:number,d:number){
		this.closestDist = 999999;
		this.closestTarget = null;
		this.chunks.clear();
		for(let i = (this.tList.length-1); i >= 0; i--){
			this.tList[i].update(t, d);
			this.globalDamage.forEach((dm) => {
				if((this.tList[i].deleteFlag != true) && (this.tList[i].invuln != true)){
					this.tList[i].takeTypedDamage({amt: dm, type: "spell", tags: ["spell", "aoe", "trueddamage", "global"]},[20,20]);
				}
			})

			if(this.tList[i].deleteFlag){
				this.tList[i].destroy();
				this.tList.splice(i,1);
			} else {
				this.tList[i].mychunk = [Math.trunc(this.tList[i].x/this.chunks.divider[0]), Math.trunc(this.tList[i].y/this.chunks.divider[1])];
				this.chunks.index(this.tList[i]);
				if((this.tList[i].playerDist() < this.closestDist) && (this.tList[i].deleteFlag != true) && (this.tList[i].invuln != true)){
					this.closestDist = this.tList[i].playerDist();
					this.closestTarget = this.tList[i];
				}
			}
		}
		this.globalDamage = [];
	}

	updateEffects(t: number, d: number){
		for(let h = (this.hitEffects.length-1); h >= 0; h--){
			this.hitEffects[h].update(t, d);
			if(this.hitEffects[h].deleteFlag) {
				this.hitEffects[h].destroy();
				this.hitEffects.splice(h,1);
			}
		}

		for(let pl = (this.playerEffects.length-1); pl >= 0; pl--){
			this.playerEffects[pl].update(t, d);
			if(this.playerEffects[pl].deleteFlag) {
				this.playerEffects[pl].destroy();
				this.playerEffects.splice(pl,1);
			}
		}

		for(let f = (this.partEffects.length-1); f >= 0; f--){
			this.partEffects[f].update(t, d);
			if(this.partEffects[f].deleteFlag) {
				this.partEffects[f].destroy();
				this.partEffects.splice(f,1);
			}
		}

		for(let l = (this.tracerList.length-1); l >= 0; l--){
			this.tracerList[l].hitCheckT(this.tList[0]);
			this.tracerList[l].update(t, d);
		}

	}



	updateBullets(t:number,d:number){
		for(let i = (this.bList.length-1); i >= 0; i--){

			this.bList[i].updatePos(t,d);
			for(let e = this.tList.length-1; e >= 0; e--) {
				if((this.tList[e].deleteFlag != true) && (this.tList[e].invuln != true)){
					this.bList[i].hitCheck(this.tList[e]);
				}
			}
			this.bList[i].updateGFX(t,d);

			if(this.bList[i].deleteFlag){
				this.bList[i].destroy();
				this.bList.splice(i,1);
			}
		}

		for(let pp = (this.playerProjectiles.length-1); pp >= 0; pp--){
			this.playerProjectiles[pp].update(t,d);
			for(let ex = this.tList.length-1; ex >= 0; ex--) {
				if((this.tList[ex].deleteFlag != true) && (this.tList[ex].invuln != true)){
					this.playerProjectiles[pp].hitCheck(this.tList[ex]);
				}
			}
			if(this.playerProjectiles[pp].deleteFlag){
				this.playerProjectiles[pp].destroy();
				this.playerProjectiles.splice(pp,1);
			}
		}

		for(let ie = (this.eBulletList.length-1); ie >= 0; ie--){
			this.eBulletList[ie].update(t,d);
			this.eBulletList[ie].hitCheck();
			if(this.eBulletList[ie].deleteFlag){
				this.eBulletList[ie].destroy();
				this.eBulletList.splice(ie,1);
			}
		}
	}

	addHitEffect(e: Effect){
		this.hitEffects.push(e);
		this.eDisp.add(e);
	}

	addHitText(e: Effect){
		this.hitEffects.push(e);
		this.txtDisp.add(e);
	}

	addPartEffect(e: Effect){
		this.partEffects.push(e);
		this.fDisp.add(e);
	}

	addPlayerEffect(e: Effect){
		this.playerEffects.push(e)
		this.pDisp.add(e);
	}

	unstackEnemies(){
		for(let i = (this.tList.length-1); i >= 0; i--){
			this.overlapCheck(this.tList[i]);
		}
	}
	
	addEnemyBullet(e: EnemyBullet){
		this.eBulletList.push(e);
		this.ebDisp.add(e);

	}

	dropBox(supermax: boolean = false){
		if(supermax){
			this.dropSuperMaxBox();
			return;
		} else {
			let n = this.masterData.makeBox(this.difficulty);
			switch(n){
				case 999: {
					this.dropMaxBox();
					return;
				} case 9999: {
					this.dropSuperMaxBox();
					return;
				} default: {
					this.dropNormalBox(n)
				}
			}
		}

	}

	dropWidget(){
		this.masterData.widgets++;
		this.playSound("dropbox", 0.5);
		this.addPlayerEffect(new TextEffect(this,this.player.x-100+(Math.random()*200),this.player.y-100+(Math.random()*200),"Found a widget!", "aqua", 60, true, "white", 1200,50, 2, 0));
	}

	dropWidgetPack(n: number){
		this.masterData.widgets+= n;
		this.playSound("dropbox", 0.5);
		this.addPlayerEffect(new TextEffect(this,this.player.x-100+(Math.random()*200),this.player.y-100+(Math.random()*200),"Found " + n + " widgets!!!", "aqua", 80, true, "white", 1500,50, 3, 0));
	}

	dropNormalBox(quality: number = 0){
		if(quality > 5){
			quality = 5
		}
		this.playSound("dropbox", 0.5);
		this.addPlayerEffect(new TextEffect(this,this.player.x,this.player.y,"Loot Box Obtained!", "yellow", 60, true, "white", 1200,50, 2, 0));
		this.tempBoxes.push(quality);
	}

	dropMaxBox(){
		this.playSound("dropbox", 0.5);
		this.addPlayerEffect(new TextEffect(this,this.player.x,this.player.y,"MEGA Loot Box Obtained!!", "teal", 70, true, "white", 1200,50, 2, 0));
		this.tempBoxes.push(999);
	}

	dropSuperMaxBox(){
		this.playSound("dropbox", 0.5);
		this.addPlayerEffect(new TextEffect(this,this.player.x,this.player.y,"SUPER MEGA Loot Box Obtained!!!", "blue", 80, true, "white", 1200,50, 2, 0));
		this.tempBoxes.push(9999);
	}

	getDropChance(name: string): number{
		switch(name){
			case "thug": {
				return 0.001;
			} case "ufo": {
				return 0.002;
			} case "gthug": {
				return 0.002;
			} case "greenufo":{
				return 0.01;
			} case "carrier": {
				if(this.difficulty < 10){
					return 1;
				} else {
					return 0.5;
				}
			} default: {
				return 0.0001;
			}
		}
	}

	getWidgetChance(name: string): number{
		switch(name){
			case "thug": {
				return 0.01;
			} case "ufo": {
				return 0.025;
			} case "gthug": {
				return 0.025;
			} case "greenufo": {
				return 0.05;
			} case "carrier": {
				return 1;
			} default: {
				return 0.01;
			}
		}
	}

	overlapCheck(t: Target){
		if(t.ghosting){
			return;
		}
		this.checkTargetOverlap(t,this.chunks.fetchAdjacent(t,"0"));
		this.checkTargetOverlap(t,this.chunks.fetchAdjacent(t,"+y"));
		this.checkTargetOverlap(t,this.chunks.fetchAdjacent(t,"-y"));
		this.checkTargetOverlap(t,this.chunks.fetchAdjacent(t,"+x"));
		this.checkTargetOverlap(t,this.chunks.fetchAdjacent(t,"-x"));
		this.checkTargetOverlap(t,this.chunks.fetchAdjacent(t,"+x+y"));
		this.checkTargetOverlap(t,this.chunks.fetchAdjacent(t,"+x-y"));
		this.checkTargetOverlap(t,this.chunks.fetchAdjacent(t,"-x-y"));
		this.checkTargetOverlap(t,this.chunks.fetchAdjacent(t,"-x+y"));
		return;
	}

	checkTargetOverlap(c: Target, targets: Target[]){
		if(targets.length <= 0) {
			return;
		}
		let zr = 0;
		let at = 0;
		for(let i = (targets.length-1); i >= 0; i--){
			//console.log("Checking Targets");
			if((targets[i].ghosting)){

			} else if ((c.tID != targets[i].tID)){
				at = Math.abs(Math.sqrt(Math.pow(targets[i].y-c.y,2)+Math.pow(targets[i].x-c.x,2)));
				if(at < (targets[i].colrad + c.colrad)){
					zr = Math.atan2((targets[i].y-c.y),(targets[i].x-c.x));
					//console.log("collision distance: " + at + " mypos: " + c.x + "," + c.y + " tpos: " + targets[i].x + "," + targets[i].y);
					targets[i].unstack[0] += Math.cos(zr)*(1/targets[i].weight);
					targets[i].unstack[1] += Math.sin(zr)*(1/targets[i].weight);
				}
			}
		}
	}

	gunExplosion(dmg: DamageInstance[], x: number, y: number, radius: number, arpen: number[], slay: number, dh: number = 1){
		this.tList.forEach((t)=>{
			if((t != null) && (t.deleteFlag != true) && (t.invuln != true)){
				if(t.distanceTo(x,y) < (t.radius+radius)){
					dmg.forEach((d) => {
						let dhx = 1;
						if(d.type == "gun"){
							dhx = dh;
						}
						t.takeTypedDamage(d,[20,20],arpen,slay,dhx);
					})

				}
			}
		})
	}
	
	simpleExplode(dmg: DamageInstance[], x:number, y:number, radius: number){
		this.tList.forEach((t)=>{
			if((t != null) && (t.deleteFlag != true) && (t.invuln != true)){
				if(t.distanceTo(x,y) < (t.radius+radius)){
					dmg.forEach((d) => {
						t.takeTypedDamage(d,[20,20]);
					})

				}
			}
		})
	}

	vExplode(dmg: DamageInstance[], x:number, radius: number, type: string = "explosion"){
		let dmged: boolean = false;
		let crt: boolean = false;
		this.tList.forEach((t)=>{
			if((t != null) && (t.deleteFlag != true) && (t.invuln != true)){
				if(Math.abs(t.x-x) < (t.radius+radius)){
					dmged = true;
					dmg.forEach((d) => {
						if(d.tags.includes("crit")){
							crt = true;
						}
						t.takeTypedDamage(d,[20,20]);
					});
				}
			}
		})
		if(dmged && crt){
			this.sound.play("crit",{volume: 0.75});
			this.masterData.globalTotals.magicCrits += 1;

			if(this.masterData.globalTotals.magicCrits >= 1000){
				if(!this.masterData.hasAchievement("Zoltraak")){
					this.achScreen.queueAchievement(this.masterData.achieve("Zoltraak"));
				}
			}
		}
	}

	hExplode(dmg: DamageInstance[], y:number, radius: number, type: string = "explosion"){
		let dmged: boolean = false;
		let crt: boolean = false;
		this.tList.forEach((t)=>{
			if((t != null) && (t.deleteFlag != true) && (t.invuln != true)){
				if(Math.abs(t.y-y) < (t.radius+radius)){
					dmged = true;
					dmg.forEach((d) => {
						if(d.tags.includes("crit")){
							crt = true;
						}
						t.takeTypedDamage(d,[20,20]);
					});
				}
			}
		})
		if(dmged && crt){
			this.sound.play("crit",{volume: 0.75});
			this.masterData.globalTotals.magicCrits += 1;

			if(this.masterData.globalTotals.magicCrits >= 1000){
				if(!this.masterData.hasAchievement("Zoltraak")){
					this.achScreen.queueAchievement(this.masterData.achieve("Zoltraak"));
				}
			}
		}
	}

	initTouchControls() {
		this.input.addPointer(2);

		// let touchArea = this.add.rectangle(0, 0, this.W, this.H, 0xFFFFFF).setOrigin(0).setAlpha(0.001);
		// touchArea.setInteractive({ useHandCursor: true, draggable: true });

		let touchId: number = -1;
		let touchButton: number = -1;

		this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
			/*
			if (!this.player.isTouched) {
				//this.player.touchStart(pointer.x, pointer.y);
				//touchId = pointer.id;
				//touchButton = pointer.button;
			}
			else if (this.player.isTouched && !this.player.isTapped) { // Use second touch point as a trigger
				//this.player.doABarrelRoll();
			}
			*/
			if(this.player != null){
				this.player.fire();
			}

		});

		this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
			if (touchId == pointer.id) {
				//this.player.touchDrag(pointer.x, pointer.y);
			}
		});

		this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
			/*
			if (touchId == pointer.id && touchButton == pointer.button) {
				// this.ui.debug.setText(`${new Date().getTime()} - id:${pointer.id} button:${pointer.button}`);
				//this.player.touchEnd(pointer.x, pointer.y);
			}
			*/
			if(this.player != null){
				this.player.unfire();
			}
		});
	}

	calculateGunDamage(dmg: DamageInstance[], source: Weapon, tg: Target): boolean{
		return false;
	}

	toggleTracer(){
		if(this.tracing) {
			this.tracing = false;
		} else {
			this.tracing = true;
		}
	}

	addTracer(t: Tracer){
		this.add.existing(t);
		this.tracers.add(t);
		this.tracerList.push(t)
		t.draw();
	}

	clearTracers(){
		for(let r = 0; r < this.tracerList.length; r++){
			this.tracerList[r].destroy()
		}

		for(let d = 0; d < this.dotList.length; d++){
			this.dotList[d].destroy()
		}
		this.tracerList = [];
		this.dotList = [];
	}

	addBullet(b: Bullet){
		this.bList.push(b);
		if(this.tracing) {
			b.trace = true;
		}
		this.bDisp.add(b);
	}

	getProjID(): number{
		this.pID++;
		if(this.pID > 999999999){
			this.pID = -999999999;
		}
		return this.pID;
	}

	addPlayerProjectile(p: PlayerObject){
		this.playerProjectiles.push(p);
		this.bDisp.add(p);
	}

	addGroundHazard(p: PlayerObject){
		this.playerProjectiles.push(p);
		this.grDisp.add(p);
	}

	dot(x: number, y: number){
		let gfx = new DotTracker(this,x,y);
		//this.add.existing(gfx);
		this.tracers.add(gfx);
		this.dotList.push(gfx);
		this.add.existing(gfx);
		//console.log("dot: "+ x + ", "+ y);

	}
	

	getTargetID(): number{
		this.tID++;
		if(this.tID > 999999999){
			this.tID = -999999999;
		}
		return this.tID;
	}

	swapMusic(m: MusicKey){
		if(this.musicList[0] != null){
			this.musicList[0].stop();
			this.musicList[0] = new Music(this,m,{volume: this.musicVolume});
			this.musicList[0].play();
		}
	}

	progress(){
		this.masterData.money += this.score;
		this.musicList.forEach((m) => {m.stop();})
		this.sound.stopAll();
		this.masterData.lootBoxes = this.masterData.lootBoxes.concat(this.tempBoxes);
		this.addEvent(1050, () => {
			//this.musicTitle.stop();
			this.masterData.saveGame();
			this.scene.start("LootScene", {gameData: this.masterData});
		});
	}

	getCameraDiag(): number{
		return Math.hypot(1920/this.zoom[0],1080/this.zoom[1]);
	}

	referForDelete(p: Phaser.GameObjects.Particles.ParticleEmitter){
		p.on("complete", ()=> {
			p.destroy();
			//console.log("destroyed emitter")
		}, this);
	}

	getNextMusic(): MusicKey{
		switch(this.curMusicIndex){
			case 0: {
				return "m_lv1"; // aoe2
				break;
			} case 1: {
				return "m_lv2"; // machina
				break;
			} case 2: {
				return "m_lv3"; // feast of stars
				break;
			} case 3: {
				return "m_lv4"; // flap toward the hope
				break;
			} case 4: {
				return "m_lv5"; // tatara the furnace
				break;
			} case 5: {
				return "m_lv6"; // bell of avici
				break;
			} default: {
				return "m_lv1";
				break;
			}
		}
	}

	advanceMusic(){
		let curix = 0;
		if(this.difficulty > 49){
			curix = 5;
		} else if (this.difficulty > 39) {
			curix = 4;
		} else if (this.difficulty > 29) {
			curix = 3;
		} else if (this.difficulty > 19) {
			curix = 2;
		} else if (this.difficulty > 9) {
			curix = 1;
		}
		//console.log("at difficulty: " + this.difficulty + " with current index: " + this.curMusicIndex + " to " + curix);
		if(curix <= this.curMusicIndex){
			return;
		} else {
			this.curMusicIndex = curix;
		}

		if(this.musicList[0] instanceof Music){
			this.musicList[0].startFade("out", 2000, 0.6);
		}

		this.queuedMusic = this.getNextMusic();
		console.log("next music" + this.queuedMusic);

	}

	incDifficulty(n: number, announce: boolean = false){
		this.difficulty += n;
		if(announce){
			this.announceWave();
			this.advanceMusic();
			if(this.difficulty >= 50){
				if(!this.masterData.hasAchievement("Challenger Deep")){
					console.log("Adding achievement: Challenger Deep");
					this.achScreen.queueAchievement(this.masterData.achieve("Challenger Deep"));
				}
			}
			if(this.difficulty > 0){
				if(!this.masterData.hasAchievement("Baby Steps")){
					console.log("Adding achievement: Baby Steps");
					this.achScreen.queueAchievement(this.masterData.achieve("Baby Steps"));
				}
			}
		}
	}

	forcePause(){
		if(this.shopping){
			return;
		}
		if(this.superPause){
			this.superPause = false;
			this.pScreen.setVisible(false);
			if(this.musicList[0] != null){
				this.musicList[0].setVolume(this.storedVolume);
				this.storedVolume = 0;
			}
		} else {
			this.superPause = true;
			this.pScreen.setVisible(true);
			this.pScreen.setPosition(this.player.x,this.player.y);
			this.sound.play("pause", {volume: 0.75});
			if(this.musicList[0] != null){
				this.storedVolume = this.musicList[0].volume;
				this.musicList[0].setVolume(this.storedVolume*0.25);
			}

		}


	}

	cFlash(){

	}

}
