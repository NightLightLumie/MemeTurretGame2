import { Item } from "./Item";
import { GameScene } from "@/scenes/GameScene";
import { Player } from "@/components/Player";

export class SimpleCDItem extends Item{


    constructor(scene:GameScene, p: Player, id: string, slot: number){
        super(scene, p, id, slot);
        this.addEffect();
    }

    addEffect(){
        switch(this.key){
            case "Cancel Death": {
                this.cooldown = 10;
                this.scene.dbTimer = [250,250];
                this.maxCD = 60000;
                break;
            } case "Focus Sash": {
                this.cooldown = 10;
                this.maxCD = 180000;
                this.value = 0.25;
                this.owner.sashed = true;
                break;
            } case "Mandrake": {
                this.owner.leech[1] = 10;
                this.owner.leech[2] = 0.01;
                this.cooldown = 10;
                this.maxCD = 1000;
                break;
            } default: {
                console.log("Cannot find item with name: " + this.key);
                break;
            }
        }
    }

    levelUp(){
        if(this.level < this.maxLevel){
            this.level++;
        } else {
            return;
        }
        switch(this.key){
            case "Cancel Death": {
                this.scene.dbTimer[0] += 50;
                this.scene.dbTimer[1] += 50;
                this.upgradeCD(1500);
                break;
            } case "Focus Sash": {
                this.upgradeCD(6000);
                this.value -= 0.025;
                break;
            } case "Mandrake": {
                this.owner.leech[1] += 1.5;
                this.upgradeCD(50);
                break;
            } default: {
                console.log("Cannot find item with name: " + this.key);
                break;
            }
        }
    }

    update(t: number, d: number){
        super.update(t,d);
        if(this.cooldown > 0){
            this.cooldown -= d;
            if(this.cooldown <= 0){
                this.cooldown = 0;
                if(this.key == "Focus Sash"){
                    this.owner.sashed = true;
                }
            }
        }
    }

    upgradeCD(n: number){
        this.cooldown = this.cooldown/this.maxCD;
        this.maxCD -= n;
        this.cooldown *= this.maxCD;
    }

    setCooldown(): boolean{
        if(this.cooldown == 0){
            this.cooldown = this.maxCD;
            return true;
        } else {
            return false;
        }

    }
}