import { BaseScene } from "@/scenes/BaseScene";
import { Music } from "@/components/Music";
import { GlobalVariables } from "@/components/GlobalVariables";
import { ModeSelectButton } from "@/components/Graphics/ModeSelectButton";
import { Button } from "@/components/WeaponFunctions/Button";
import { AchievementDisplayPanel } from "@/components/Graphics/AchievementDisplayPanel";
import { Effect } from "@/components/Graphics/Effect";
import { SimpleParticle } from "@/components/Graphics/SimpleParticle";
import { AnnouncePanel } from "@/components/Graphics/AnnouncePanel";

export class ModeSelectScene extends BaseScene {
	private bkg: Phaser.GameObjects.Image;
	private fscreen: Phaser.GameObjects.Rectangle;
	private flashTimer: number[];
	private progressTimer: number[];
	private arrow: Phaser.GameObjects.Image;
	public index: number;
	public end: number;
	public masterData: GlobalVariables;
    private skipTimer: number[]
    private skipping: boolean;
	private ending: boolean;
	private stageMusic: Phaser.Sound.WebAudioSound;
	private fadeMusic: number[];

	private storym: ModeSelectButton;
	private endlessm: ModeSelectButton;

	private acButton: Button;
	private acButtonSpr: Phaser.GameObjects.Sprite;
	private acScreen: AchievementDisplayPanel;

	private lpos: number = 240;
	private rpos: number = 1920-240;
	private ypos: number = 300;

	private cpos: [number, number] = [0,0];
	private mpos: [number, number] = [0,0];

	private showingAchievements: boolean = false;

	private effectList: Effect[] = [];
	private genTime: [number,number] = [1000,1000];
	private effectLayer: Phaser.GameObjects.Container;
	private title: Phaser.GameObjects.Text;

	private achScreen: AnnouncePanel;

	constructor() {
		super({ key: "ModeSelectScene" });
	}

    init(data: { gameData: GlobalVariables; })
	{
		console.log('init, data');
		this.masterData = data.gameData;
	}

	create(): void {
		this.fade(false, 200, 0x000000);
		this.index = 1;
		this.end = 10;
		this.ending = false;
		this.flashTimer = [0,500];
		this.progressTimer = [100,100];
        this.skipTimer = [0,1000];
        this.skipping = false;
		this.fadeMusic = [1000,1000,0,1];
		this.effectList = [];
		this.genTime = [200,200];

		this.bkg = this.add.image(0,0,"modebkg");
		this.bkg.setOrigin(0,0);
		this.bkg.setScale(2,2);
		this.fitToScreen(this.bkg);
		this.bkg.setDepth(-100);

		this.effectLayer = new Phaser.GameObjects.Container(this,0,0);
		this.add.existing(this.effectLayer);
		this.effectLayer.setDepth(0);

		this.title = this.addText({
			x: 960,
			y: 160,
			size: 80,
			color: "white",
			text: "Choose Your Game Mode:"
		});
		this.title.setOrigin(0.5,0.5);
		this.add.existing(this.title);
		this.title.setDepth(100);

		this.arrow = this.add.image(this.lpos, this.ypos,"progressarrow");
		this.arrow.setVisible(false);
		this.arrow.setDepth(16);

		this.acScreen = new AchievementDisplayPanel(this,0,0);
		this.acScreen.setVisible(false);
		this.add.existing(this.acScreen);
		this.acScreen.setDepth(14);

		this.cpos = [1920-60-120, 1080-60-60];
		this.mpos = [1440, 810];

		this.acButton = new Button(this,this.mpos[0],this.mpos[1]);
		this.add.existing(this.acButton);
		this.acButton.setDepth(15);

		this.acButtonSpr = this.add.sprite(this.mpos[0],this.mpos[1],"acnext");
		this.add.existing(this.acButtonSpr);
		this.acButtonSpr.setDepth(16);
		this.acButtonSpr.setScale(1.5);

		this.acButton.bindInteractive(this.acButtonSpr);


		this.storym = new ModeSelectButton(this,240,370,"storylocked");
		this.endlessm = new ModeSelectButton(this,240,810,"endless");
		this.add.existing(this.storym);
		this.add.existing(this.endlessm);

		this.achScreen = new AnnouncePanel(this,960,540,1);
		this.add.existing(this.achScreen);
		this.achScreen.setDepth(30);

		this.masterData.achievementQueue.forEach((acq) => {
			this.achScreen.queueAchievement(this.masterData.achieve(acq));
		});
		this.acScreen.refresh();

		this.fscreen = new Phaser.GameObjects.Rectangle(this,960,540,1960,1120,0x000000,1);
		this.fscreen.setAlpha(0);
		this.fscreen.setOrigin(0.5,0.5);
		this.fscreen.setVisible(false);
		this.add.existing(this.fscreen);
		this.fscreen.setDepth(999);

		this.showingAchievements = false; 

		this.stageMusic = new Music(this,"m_loot",{volume:0});
		this.stageMusic.play();
		
		this.input.addPointer(2);
		let touchId: number = -1;
		this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
			this.next();
		});

		this.endlessm.on("down", this.startProgression, this);
		this.storym.on("down", this.failProgression, this);

		this.acButtonSpr.on("pointerover", this.buttonOver, this);
		this.acButtonSpr.on("pointerout", this.buttonOut, this);
		this.acButton.on("down", this.swapScreen, this);

		this.musicFade(1000,0,0.4);
	}

	update(time: number, delta: number) {
		const pointer = this.input.activePointer;
		const worldX = this.cameras.main.getWorldPoint(pointer.x, pointer.y).x;
		const worldY = this.cameras.main.getWorldPoint(pointer.x, pointer.y).y;
		if(this.flashTimer[0] > 0){
			this.flashTimer[0] -= delta;
			if(this.flashTimer[0] <= 0){
				this.flashTimer[0] = 0;
				this.fscreen.setAlpha(0);
				this.fscreen.setVisible(false);
			} else {
				this.fscreen.setAlpha(this.flashTimer[0]/this.flashTimer[1]);
			}
		}

		if(this.showingAchievements){
			this.arrow.setVisible(true);
		} else {
			this.arrow.setVisible(false);
		}

		this.achScreen.update(time,delta);

		if(this.ending){
			return;
		}

		this.acScreen.update(time,delta);

		if(worldX > 540){
			this.arrow.setScale(1,1)
			this.arrow.x = (this.rpos) + (Math.sin(time/250)*25);
		} else {
			this.arrow.setScale(-1,1);
			this.arrow.x = (this.lpos) + (Math.sin(time/250)*25);
		}

		if(this.progressTimer[0] > 0){
			this.progressTimer[0] -= delta;
			if(this.progressTimer[0] <= 0){
				this.progressTimer[0] = 0;
			}
		}

		this.updateEffects(time, delta);
		this.updateParticleGenerator(time,delta);

		if(this.fadeMusic[0] < this.fadeMusic[1]){
			this.fadeMusic[0] += delta;
			if(this.fadeMusic[0] >= this.fadeMusic[1]){
				this.stageMusic.setVolume(this.fadeMusic[3]);
				this.fadeMusic = [1000,1000,0,1];
			} else {
				this.stageMusic.setVolume(this.fadeMusic[2] + ((this.fadeMusic[0]/this.fadeMusic[1])*(this.fadeMusic[3]-this.fadeMusic[2])));
			}
		}
	}

	swapScreen(){
		if(this.ending){
			return;
		}
		if(this.showingAchievements){
			this.showingAchievements = false;
			this.bkg.setTexture("modebkg");
			this.storym.show();
			this.endlessm.show();
			this.acScreen.setVisible(false);
			this.acButtonSpr.setTexture("acnext");
			this.acButtonSpr.setScale(2);
			this.acButtonSpr.setPosition(this.mpos[0], this.mpos[1]);
			this.acButton.setPosition(this.mpos[0], this.mpos[1]);
			this.arrow.setVisible(false);
			this.startFlash(500);
			this.sound.play("scroll", {volume:0.75});
			this.progressTimer[0] = this.progressTimer[1];
			this.title.setVisible(true);
		} else {
			if(!this.masterData.hasAchievement("Vanity")){
				this.achScreen.queueAchievement(this.masterData.achieve("Vanity"));
				this.acScreen.refresh();
			}
			this.showingAchievements = true;
			this.bkg.setTexture("modebkg_ach");
			this.storym.hide();
			this.endlessm.hide();
			this.acScreen.setVisible(true);
			this.acButtonSpr.setTexture("acbackbtn");
			this.acButtonSpr.setScale(1);
			this.acButtonSpr.setPosition(this.cpos[0], this.cpos[1]);
			this.acButton.setPosition(this.cpos[0], this.cpos[1]);
			this.arrow.setVisible(true);
			this.startFlash(500);
			this.sound.play("scroll", {volume:0.75});
			this.progressTimer[0] = this.progressTimer[1];
			this.title.setVisible(false);

		}
	}

	next(){
		if(!this.showingAchievements){
			return;
		}
		if(this.ending){
			return;
		}
		if(this.progressTimer[0] > 0){
			return;
		}
		const pointer = this.input.activePointer;
		const worldX = this.cameras.main.getWorldPoint(pointer.x, pointer.y).x;
		const worldY = this.cameras.main.getWorldPoint(pointer.x, pointer.y).y;
		if(worldX > 540){
			this.acScreen.forward();
		} else {
			this.acScreen.back();
		}
		this.sound.play("scroll", {volume:0.75});
	}

	startFlash(t: number){
		this.flashTimer = [t,t];
		this.fscreen.setAlpha(1);
		this.fscreen.setVisible(true);
	}

	musicFade(time: number, begin: number, end: number){
		this.fadeMusic = [0,time,begin,end];
	}

	startProgression(){
		if(this.ending){
			return;
		}
		this.endlessm.lock();
		this.storym.lock();
		this.progress();
	}

	failProgression(){
		this.sound.play("cancelfail", {volume:0.25});
	}

	buttonOver(){
		if(this.ending){
			return;
		}
		this.acButtonSpr.setFrame(1);
	}

	buttonOut(){
		if(this.ending){
			return;
		}
		this.acButtonSpr.setFrame(0);
	}

	progress() {
		if(this.ending){
			return;
		}
		this.sound.play("vineboom", {volume: 0.25});
		this.ending = true;
		this.fade(true, 1000, 0x000000);
		this.musicFade(1000,0.4,0);
		this.addEvent(1050, () => {
			this.stageMusic.stop();
            this.scene.start("GameScene", {gameData: this.masterData});
		});
	}

	updateEffects(t: number, d: number){
        for(let h = (this.effectList.length-1); h >= 0; h--){
			this.effectList[h].update(t, d);
			if(this.effectList[h].deleteFlag) {
				this.effectList[h].destroy();
				this.effectList.splice(h,1);
			}
		}
	}

	addEffect(e: Effect){
        this.effectLayer.add(e);
        this.effectList.push(e);
    }

	updateParticleGenerator(t: number, d: number){
        if(this.genTime[0] > 0){
            this.genTime[0] -= d;
            if(this.genTime[0] <= 0){
                this.genTime[0] = this.genTime[1];
                this.addEffect(new SimpleParticle(this,-20+(Math.random()*1960), 1080, 20+(Math.random()*30),[1,1.25],[0.35,0],0xFFFFFF,1500+(Math.random()*3000),
                0,[0,-500+(Math.random()*-500)],[1,3]));
            }
        }
	}

}
