import { GameScene } from "@/scenes/GameScene";
import { ItemDisplay } from "./ItemDisplay";

export class UI extends Phaser.GameObjects.Container {
	public scene: GameScene;

	private panel: Phaser.GameObjects.Container;
	private background: Phaser.GameObjects.Image;
	private text: Phaser.GameObjects.Text;
	private waveTxt: Phaser.GameObjects.Text;
	private lootTxt: Phaser.GameObjects.Text;
	private itemDisplay: ItemDisplay;
	private playerBack: Phaser.GameObjects.Ellipse;
	private playerDisp: Phaser.GameObjects.Image;
	private hpGfx: Phaser.GameObjects.Graphics;
	private sGfx: Phaser.GameObjects.Graphics;
	private hpText: Phaser.GameObjects.Text;
	private shieldText: Phaser.GameObjects.Text;
	private static playerIconPosX = 80;
	private static playerIconPosY = -1660;

	constructor(scene: GameScene) {
		super(scene, 0, 0);
		scene.add.existing(this);
		this.scene = scene;

		const panelHeight = 200;


		this.panel = this.scene.add.container(0, 0);
		this.add(this.panel);

		this.background = this.scene.add.image(0, 0, "hud");
		this.background.setScale(panelHeight / this.background.height);
		this.panel.add(this.background);

		this.text = this.scene.addText({
			x: -70,
			y: 0,
			size: 40,
			color: "#FFFFFF",
			text: "Score: ",
		});
		this.text.setStroke("black", 4);
		this.text.setOrigin(0, 0.5);
		this.panel.add(this.text);

		this.waveTxt = this.scene.addText({
			x: -1040,
			y: -1760,
			size: 50,
			color: "#ffb836",
			text: "Wave: " + this.scene.curWave,
		});
		this.waveTxt.setStroke("black", 8);
		this.waveTxt.setOrigin(0, 0.5);
		this.panel.add(this.waveTxt);

		this.lootTxt = this.scene.addText({
			x: -620,
			y: -1760,
			size: 50,
			color: "#ffee00",
			text: "Lootboxes: " + this.scene.tempBoxes.length,
		});
		this.lootTxt.setStroke("black", 8);
		this.lootTxt.setOrigin(0, 0.5);
		this.panel.add(this.lootTxt);

		this.background.setAlpha(0.5);
		this.text.setAlpha(0.5);
		this.waveTxt.setAlpha(0.75);
		this.lootTxt.setAlpha(0.75);
		this.playerBack = this.scene.add.ellipse(UI.playerIconPosX, UI.playerIconPosY,260,260, 0x858585);
		this.add(this.playerBack);
		this.playerBack.setOrigin(0.5,0.5);
		this.playerBack.setAlpha(0.75);
		this.playerDisp = this.scene.add.image(UI.playerIconPosX, UI.playerIconPosY,"turret_icon");
		this.playerDisp.setOrigin(0.5,0.5);
		this.playerDisp.setScale(2,2);
		this.add(this.playerDisp);
		this.playerDisp.setAlpha(0.75);

		this.hpGfx = this.scene.add.graphics();
		this.add(this.hpGfx);
		this.hpGfx.setAlpha(0.75);

		this.sGfx = this.scene.add.graphics();
		this.add(this.sGfx);
		this.sGfx.setAlpha(0.75);

		this.hpText = this.scene.addText({
			x: UI.playerIconPosX,
			y: UI.playerIconPosY,
			size: 40,
			color: "white",
			text: "HP: 1000 / 1000",
		});
		this.hpText.setOrigin(0.5,0.5);
		this.hpText.setAlpha(0.75);
		this.hpText.setStroke("#028a00",4);
		this.add(this.hpText);

		this.shieldText = this.scene.addText({
			x: UI.playerIconPosX,
			y: UI.playerIconPosY+30,
			size: 36,
			color: "white",
			text: "Shields: ",
		});
		this.shieldText.setOrigin(0.5,0.5);
		this.shieldText.setAlpha(0.75);
		this.shieldText.setStroke("#0066ff",4);
		this.add(this.shieldText);
		this.shieldText.setVisible(false);
		/*
		this.panel.setPosition(
			this.scene.player.x + 1920 - 380,
			this.scene.player.y + 1080 - 220
		);*/
	}


	update(time: number, delta: number) {
		this.x = this.scene.player.x + 1920 - 420;
		this.y = this.scene.player.y + 1080 - 180;
		this.text.setText("Score: " + this.scene.score +" €");
		if(this.scene.curWave <= 10){
			this.waveTxt.setText("Wave: " + this.scene.curWave);
		} else {
			this.waveTxt.setText("Wave: ???");	
		}

		this.lootTxt.setText("Lootboxes: " + this.scene.tempBoxes.length);
		this.updateHP();
	}

	updateShields(): boolean{
		let sm = this.scene.player.gatherShields();
		this.sGfx.clear();
		if((this.scene.player.pShield[0] <= 0) && (sm <= 0)){
			this.shieldText.setText("Shields: 0");
			this.shieldText.setVisible(false);
			return false;
		} else {
			let total = sm+this.scene.player.pShield[0];
			this.shieldText.setText("Shields: " + Math.trunc(total));
			this.shieldText.setVisible(true);
			let iterations = Math.trunc(total/this.scene.player.maxHP);
			let res = total%this.scene.player.maxHP;

			if(iterations > 0){
				for(let n = 0; n < iterations; n++){
					this.sGfx.lineStyle(12,0x00C3FF,1);
					this.sGfx.fillStyle(0x000000,0);
					this.sGfx.beginPath();
					this.sGfx.arc(UI.playerIconPosX, UI.playerIconPosY,168+((n+1)*22),-1*Math.PI/2,(-1*Math.PI/2)-(2*Math.PI*1),true,0.01);
					this.sGfx.strokePath();
					this.sGfx.closePath();
				}
			}

			if(sm > 0){
				if(res > 0){
					this.sGfx.lineStyle(12,0x00C3FF,1);
					this.sGfx.fillStyle(0x000000,0);
					this.sGfx.beginPath();
					this.sGfx.arc(UI.playerIconPosX, UI.playerIconPosY,168+((iterations+1)*22),-1*Math.PI/2,(-1*Math.PI/2)-(2*Math.PI*(res/this.scene.player.maxHP)),true,0.01);
					this.sGfx.strokePath();
					this.sGfx.closePath();
				}

			}

			if(this.scene.player.pShield[0] > 0){
				if(this.scene.player.pShield[0] < this.scene.player.pShield[1]){
					this.sGfx.lineStyle(12,0x00FFD9,1);
				} else {
					this.sGfx.lineStyle(12,0xb5fff4,1);
				}

				this.sGfx.fillStyle(0x000000,0);
				this.sGfx.beginPath();
				this.sGfx.arc(UI.playerIconPosX, UI.playerIconPosY,168+(22),-1*Math.PI/2,(-1*Math.PI/2)-(2*Math.PI*(this.scene.player.pShield[0]/this.scene.player.maxHP)),true,0.01);
				this.sGfx.strokePath();
				this.sGfx.closePath();
			}

			return true;
		}
	}
	

	updateHP(){
		if(!this.updateShields()){
			this.hpText.setY(UI.playerIconPosY);
		} else {
			this.hpText.setY(UI.playerIconPosY-30);
		}
		this.hpText.setText("HP: " + Math.trunc(this.scene.player.health) + " / " + Math.trunc(this.scene.player.maxHP));
		let percent = this.scene.player.health/this.scene.player.maxHP;
		let percent2 = (this.scene.player.redHP+this.scene.player.health)/this.scene.player.maxHP
		let color = 0x00FF00;
		if(percent < 0.25){
			color = 0x962D00;
			this.hpText.setStroke("#962D00",4);
		} else if (percent < 0.5){
			color = 0xFF8C00;
			this.hpText.setStroke("#FF8C00",4);
		} else if (percent < 0.75){
			color = 0xFFF200;
			this.hpText.setStroke("#FFF200",4);
		} else {
			this.hpText.setStroke("#028a00",4);
		}

		this.hpGfx.clear();
		this.hpGfx.lineStyle(16,0xFF0000,1);
		this.hpGfx.fillStyle(0x000000,0);
		this.hpGfx.beginPath();
		this.hpGfx.arc(UI.playerIconPosX, UI.playerIconPosY,168,-1*Math.PI/2,(-1*Math.PI/2)-(2*Math.PI*percent2),true,0.01);
		this.hpGfx.strokePath();
		this.hpGfx.closePath();

		this.hpGfx.lineStyle(16,color,0.75);
		this.hpGfx.fillStyle(0x000000,0);
		this.hpGfx.beginPath();
		this.hpGfx.arc(UI.playerIconPosX, UI.playerIconPosY,168,-1*Math.PI/2,(-1*Math.PI/2)-(2*Math.PI*percent),true,0.01);
		this.hpGfx.strokePath();
		this.hpGfx.closePath();
	}
}
