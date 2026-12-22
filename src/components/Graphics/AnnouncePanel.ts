import { GameScene } from "@/scenes/GameScene";

export class AnnouncePanel extends Phaser.GameObjects.Container{
    public scene: GameScene;
    private queue: string[];
    private ready: boolean = true;
    private wTimer: number[] = [0,3000];
    private fTimer: number[] = [0,1000];
    private vTimer: number[] = [0,200];
    private achImage: Phaser.GameObjects.Image;
    private dAlpha: number = 0.75;
    constructor(scene: GameScene, x: number, y: number){
        super(scene,x,y);
        this.scene = scene;
        this.queue = [];
        this.achImage = this.scene.add.image(1495+810+40,240,"a1_panel");
        this.achImage.setScale(1.5,1.5);
        this.achImage.setAlpha(0.75);
        this.add(this.achImage);
    }

    queueAchievement(name: string){
        this.queue.push(name);
    }

    update(t: number, d: number){
        this.x = this.scene.player.x;
        this.y = this.scene.player.y;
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
        this.scene.playSound("achieve", 0.5);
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