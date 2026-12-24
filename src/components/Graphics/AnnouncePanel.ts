import { BaseScene } from "@/scenes/BaseScene";

export class AnnouncePanel extends Phaser.GameObjects.Container{
    private queue: string[];
    private ready: boolean = true;
    private wTimer: number[] = [0,2500];
    private fTimer: number[] = [0,1000];
    private vTimer: number[] = [0,200];
    private achImage: Phaser.GameObjects.Image;
    private orient: Phaser.GameObjects.Image;
    private dAlpha: number = 0.75;
    private baseScale: number = 2;
    private curScale: number = 1;
    private mode: string;
    private followTarget: string;
    constructor(scene: BaseScene, x: number, y: number, sceneScale: number = 1){
        super(scene,x,y);
        this.scene = scene;
        this.queue = [];
        this.achImage = this.scene.add.image(1495+810+40,240,"a1_panel");
        this.achImage.setScale(1.5,1.5);
        this.achImage.setAlpha(0.75);
        this.add(this.achImage);
        
        this.curScale = sceneScale/this.baseScale;
        this.setScale(this.curScale);
        
        this.orient = this.scene.add.image(0,0,"coin");
        this.add(this.orient);
        this.orient.setVisible(false);
    }

    queueAchievement(name: string){
        if(name == "default"){
            return;
        }
        this.queue.push(name);
    }

    update(t: number, d: number){
        if(this.queue.length > 0){
            if(this.ready){
                this.announce();
            }
        }
        if(this.vTimer[0] > 0){
            this.vTimer[0] -= d;
            if(this.vTimer[0] <= 0){
                this.achImage.setX(1495);
                this.vTimer[0] = 0;
            } else {
                this.achImage.x -= (810+40)*(1/0.2)*(d/1000);
            }
        } else if(this.wTimer[0] > 0){
            this.wTimer[0] -= d;
            if(this.wTimer[0] <= 0){
                this.wTimer[0] = 0;
            }
        } else if (this.fTimer[0] > 0){
            this.fTimer[0] -= d;
            if(this.fTimer[0] <= 0){
                this.ready = true;
                this.achImage.setVisible(false);
            } else {
                this.achImage.setAlpha(this.fTimer[0]/this.fTimer[1]);
            }
        }
    }

    announce(){
        if(this.queue[0] == "a1_panel"){
            this.scene.sound.play("bigachieve", {volume: 0.4});
        } else {
            this.scene.sound.play("achieve", {volume: 0.4}); 
        }
        this.achImage.setTexture(this.queue[0]);
        this.achImage.setVisible(true);
        this.achImage.setAlpha(1);
        this.queue.splice(0,1);
        this.ready = false;
        this.achImage.setX(1495+810+40);
        this.vTimer[0] = this.vTimer[1];
        this.wTimer[0] = this.wTimer[1];
        this.fTimer[0] = this.fTimer[1];
    }
}