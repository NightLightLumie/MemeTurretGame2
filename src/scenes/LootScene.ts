import { GlobalVariables } from "@/components/GlobalVariables";
import { BaseScene } from "./BaseScene";
import { Lootbox } from "@/components/WeaponFunctions/Lootbox";
import { AugmentDisplayBar } from "@/components/WeaponFunctions/Augments/AugmentDisplayBar";
import { WeaponEntry } from "@/components/DataTypes";
import { Music } from "@/components/Music";
import { Effect } from "@/components/Graphics/Effect";
import { SimpleParticle } from "@/components/Graphics/SimpleParticle";
import { AnnouncePanel } from "@/components/Graphics/AnnouncePanel";

export class LootScene extends BaseScene{

    
    public lootTable: number [] = [];
    public masterData: GlobalVariables;
    public curBox: Lootbox;
    public curIndex: number = 0;
    private gImage: Phaser.GameObjects.Image;
    private tOff: number = 0;
    private bkg: Phaser.GameObjects.Image;
    private state: string = "waiting";
    private waitTime: [number,number] = [1000,1000];
    private genTime: [number,number];
    private displayBars: AugmentDisplayBar[];
    private xps: number = 960;
    private yps: number = 840;
    private spacer: number = 68;
    private skip: boolean = false;
    private blinkRect: Phaser.GameObjects.Rectangle;
    private stageMusic: Phaser.Sound.WebAudioSound;
    private flashTimer: [number,number] = [0,0];
    private effectLayer: Phaser.GameObjects.Container;
    private effectList: Effect[];
    public achScreen: AnnouncePanel;

	constructor() {
		super({ key: "LootScene" });
	}

	init(data: { gameData: GlobalVariables; })
	{
		console.log('init, data');
		this.masterData = data.gameData;
	}

    create(): void {
        this.resetVariables();
        //console.log("Amount of boxes: " + this.masterData.lootBoxes.length);
        if(this.masterData.lootBoxes.length <= 0){
            this.skip = true;
            this.progress();
            return;
        } else {
            this.bkg = this.add.image(0, 0, "lootbkg");
            this.bkg.setOrigin(0,0);
            this.add.existing(this.bkg);
            this.bkg.setDepth(-20);
            this.curIndex = this.masterData.lootBoxes.length-1;
            this.tOff = Math.random()*200000;
            //console.log("Generating Box");
            this.curBox = new Lootbox(this,960,540,this.masterData.lootBoxes[this.curIndex],this.generateLootTable(this.masterData.lootBoxes[this.curIndex]));
            this.add.existing(this.curBox);
            this.curBox.setDepth(5);
            this.curBox.lock();
            this.gImage = this.add.image(960,420,"blank");
            this.gImage.setScale(2,2);
            this.add.existing(this.gImage);
            this.gImage.setVisible(false);
            this.gImage.setDepth(20);
            this.initTouchControls();
            this.fade(false, 200, 0x000000);
        }
    }
    
    resetVariables(){
        super.resetVariables();
        this.lootTable = [];
        this.displayBars = []
        this.effectList = [];
        this.effectLayer = new Phaser.GameObjects.Container(this,0,0);
        this.add.existing(this.effectLayer);
        this.effectLayer.setDepth(-10);
        this.waitTime = [1000,1000];
        this.genTime = [200,200];
        this.state = "waiting";
        this.xps = 960;
        this.yps = 810;
        this.spacer = 68;
        this.skip = false;
        if(this.blinkRect){
            this.blinkRect?.destroy();
        }
        this.flashTimer = [0,0];
        this.blinkRect = this.add.rectangle(960, 540, this.W*1.25, this.H*1.25, 0);
        this.blinkRect.setOrigin(0.5,0.5);
        this.blinkRect.setDepth(999);
        this.blinkRect.setVisible(false);
        this.blinkRect.setAlpha(1);
        this.achScreen = new AnnouncePanel(this,960,540,1);
        this.add.existing(this.achScreen);
        this.achScreen.setDepth(1200);
        this.stageMusic = new Music(this,"m_up",{volume:0.4});
		this.stageMusic.play();
    }

    generateLootTable(q: number): number[]{
        this.lootTable = [];
        if(q == 999){
            this.lootTable = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,15,16,17,18,19];
        }
        if(q == 9999){
            this.lootTable = [7,7,7,9,9,9,18,18,18,14];
        }
        let pr = 0;
        let ir = 3;
        let wp = this.masterData.getGun(0);
        for(let i = 0; i < this.masterData.gunList.size; i++){
            wp = this.masterData.getGun(i);
            pr = wp.rarity-q;
            if(pr <= 2){
                pr = Math.abs(pr);
                ir -= pr;
                if(ir <= 0){
                    ir = 1;
                }
                for(let n = 0; n < ir; n++){
                    this.lootTable.push(wp.type);
                }
            }
            ir = 3;
            pr = 0;
        }
        return this.lootTable;
    }

    initTouchControls() {
		this.input.addPointer(2);

		// let touchArea = this.add.rectangle(0, 0, this.W, this.H, 0xFFFFFF).setOrigin(0).setAlpha(0.001);
		// touchArea.setInteractive({ useHandCursor: true, draggable: true });

		let touchId: number = -1;
		let touchButton: number = -1;

		this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
			if(this.state == "finished"){
				this.nextBox();
			}

		});
	}

    reveal(){
        if(this.curBox != null){
            this.blink(250,0xFFFFFF);
            this.state = "transition";
            this.waitTime[0] = 500;
            let r: number = 0;
            switch(this.curBox.lv){
                case 999: {
                    r = this.masterData.generateMaxGun(this.curBox.selectedGun);
                    break;
                } case 9999: {
                    r = this.masterData.generateSuperMaxGun(this.curBox.selectedGun);

                    if(!this.masterData.hasAchievement("Skinner Box")){
                        this.achScreen.queueAchievement(this.masterData.achieve("Skinner Box"));
                    }
                    break;
                } default: {
                    r = this.masterData.generateGun(this.curBox.selectedGun);
                    break;
                }
            }

            let w = this.masterData.inv.fetchGun(r);
            this.curBox.setAlpha(0.5);
            this.gImage.setTexture("gun_"+w.wID);
            this.gImage.setScale(2,2);
            this.gImage.setVisible(true);
            this.drawBars(w);
        }
    }

    drawBars(w: WeaponEntry){
        let ag = w.augs;
        if(ag.length <= 0) {
            return;
        }
        for(let n = 0; n < ag.length; n++){
            this.displayBars.push(new AugmentDisplayBar(this,this.xps,this.yps+(n*this.spacer),ag[n]));
        }
    }

    destroyBars(){
        this.displayBars.forEach((d)=>{
            d.destroy();
        });
        this.displayBars = [];
    }

    nextBox(){
        this.state = "waiting";
        this.waitTime[0] = 500;
        this.blink(250,0xFFFFFF);
        this.gImage.setTexture("blank");
        this.gImage.setScale(2,2);
        this.gImage.setVisible(false);
        this.masterData.lootBoxes.splice(this.curIndex);
        this.destroyBars();
        this.curIndex--;
        if(this.masterData.lootBoxes.length >= 1){
            this.curBox.destroy();
            this.curBox = new Lootbox(this,960,540,this.masterData.lootBoxes[this.curIndex],this.generateLootTable(this.masterData.lootBoxes[this.curIndex]));
            this.curBox.setAlpha(1);
            this.curBox.lock();
        } else {
            this.curBox.setVisible(false);
            this.progress();
        }
    }

    update(time: number, delta: number){
        if(this.skip){
            return;
        }

        this.achScreen.update(time,delta);

        if(this.flashTimer[0] > 0){
            this.flashTimer[0] -= delta;
            if(this.flashTimer[0] > 0){
                this.blinkRect.setAlpha(this.flashTimer[0]/this.flashTimer[1]);
            } else {
                this.flashTimer = [0,0];
                this.blinkRect.setVisible(false);
                this.blinkRect.setAlpha(1);
            }
        }

        this.tOff += delta;
        if(this.tOff > 200000) {
            this.tOff -= 200000;
        }
        this.gImage.setY(420+(40*Math.sin(this.tOff/400)));
        if(this.curBox != null){
            this.curBox.update(time,delta);
        }
        this.updateState(time,delta);
        this.updateEffects(time,delta);
        this.updateParticleGenerator(time,delta);

    }

    updateState(t: number, d: number){
        switch(this.state){
            case "waiting": {
                if(this.waitTime[0] > 0) {
                    this.waitTime[0] -= d;
                    if(this.waitTime[0] <= 0){
                        this.waitTime[0] = 0;
                        if(this.curBox != null){
                            this.curBox.unlock();
                        }
                        console.log("finished wait time")
                        this.state = "active";
                    }
                }
                break;
            } case "active": {
                break;
            } case "transition": {
                if(this.waitTime[0] > 0) {
                    this.waitTime[0] -= d;
                    if(this.waitTime[0] <= 0){
                        this.waitTime[0] = 0;
                        this.state = "finished";
                    }
                }
                break;
            } case "finished": {
                break;
            }
        }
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
                this.addEffect(new SimpleParticle(this,-20+(Math.random()*1960), -400, 50+(Math.random()*100),[1,1.5],[0.75,0],0xFFFFFF,1500+(Math.random()*3000),
                120+(Math.random()*360),[-250+(Math.random()*500),400+(Math.random()*400)],[1,1]));
            }
        }
    }

    blink(t: number, color: number){
        this.flashTimer = [t,t];
        this.blinkRect.setFillStyle(color);
        this.blinkRect.setAlpha(1);
        this.blinkRect.setVisible(true);
    }

    progress(){
        this.stageMusic.stop();
		this.sound.stopAll();
		this.addEvent(0, () => {
			//this.musicTitle.stop();
			this.masterData.saveGame();
			this.scene.start("UpgradeScene", {gameData: this.masterData});
		});
	}
}