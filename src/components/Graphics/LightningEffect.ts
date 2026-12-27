import { generateLightningPath, getAngleToward, getDistance, randomSign } from "../TurretMath";
import { Effect } from "./Effect";
import { BaseScene } from "@/scenes/BaseScene";
export class LightningEffect extends Effect {
    private points: [number,number][] = [];
    private lines: Phaser.GameObjects.Sprite[] = [];
    private sparks: Phaser.GameObjects.Sprite[] = [];
    private fade: [number,number] = [5000,5000];
    private endPos: [number,number] = [100,100];
    constructor (scene: BaseScene, x: number, y: number,  endPos: [number,number]){
        super(scene,x,y);
        this.setBlendMode(Phaser.BlendModes.ADD);
        this.lines = [];
        this.sparks = [];
        this.fade = [500,500];
        this.endPos = [endPos[0]-x, endPos[1]-y];
        let base: Phaser.GameObjects.Sprite = this.scene.add.sprite(0,0,"zap");
        base.setAngle(getAngleToward([0,0],this.endPos)*(180/Math.PI));
        base.setOrigin(0,0.5);
        base.setScale(getDistance([0,0],this.endPos)/256,128/80);
        base.setAlpha(0.25)
        this.add(base);
        this.points = generateLightningPath([0,0],this.endPos,80,120);
        
        for(let n = 1; n < this.points.length; n++){
            let sp: Phaser.GameObjects.Sprite = this.scene.add.sprite(this.points[n-1][0],this.points[n-1][1],"zap");
            let sc = getDistance(this.points[n-1], this.points[n]);
            sp.setOrigin(0,0.5);
            sp.setScale(sc/256,0.25);
            sp.setAngle(getAngleToward(this.points[n-1], this.points[n])*(180/Math.PI));
            this.add(sp);
            this.lines.push(sp);
        }
        this.sparks.push(this.scene.add.sprite(0,0,"blue_spark"));
        this.sparks.push(this.scene.add.sprite(this.endPos[0],this.endPos[1],"blue_spark"));
        this.sparks.forEach((sp) => {
            this.add(sp);
            sp.setScale(randomSign()*0.5);
            sp.setAngle(360*Math.random());
        })
    }

    update(t: number, d: number){
        if(this.fade[0] > 0){
            this.fade[0] -= d;
            if(this.fade[0] <= 0){
                this.setVisible(false);
                this.deleteFlag = true;
            } else {
                this.setAlpha(this.fade[0]/this.fade[1])
            }

        }
    }

}