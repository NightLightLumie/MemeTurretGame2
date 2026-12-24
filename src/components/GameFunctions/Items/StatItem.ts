import { GameScene } from "@/scenes/GameScene";
import { Item } from "./Item";
import { Player } from "@/components/Player";

export class StatItem extends Item{
    constructor(scene:GameScene, p: Player, id: string, slot: number){
        super(scene, p, id, slot);
        this.addEffect();
    }

    update(t: number, d: number){
    }

    addEffect(){
        switch(this.key){
            case "Yin-Yang Orb": {
                this.owner.shrink += 0.25;
                this.owner.refreshHitbox();
                this.owner.dodge += 0.1;
                break;
            } case "Zoomies": {
                this.owner.upgradeSpeed(0.2);
                this.owner.reloadHaste += 0.1;
                break;
            } case "Fortify": {
                this.owner.dmgRes += 0.15;
                break;
            } case "Light Dragon's Blessing": {
                this.owner.dmgRes += -1;
                this.owner.dmgCap = 0.25;
                break;
            } case "Vaccine": {
                this.owner.maxIFrames += 200;
                break;
            } case "Disproportionation": {
                this.owner.deferDamage += 0.2;
                break;
            } case "Void Dragon's Blessing": {
                this.owner.smite += 0.15;
                break;
            } case "Ultravibration": {
                this.owner.execute += 0.1;
                break;
            } case "Sticky Bomb": {
                this.owner.sticky += 100;
                break;
            } case "Cast Gun": {
                this.owner.conversion[0] += 100;
                this.owner.conversion[1] += 0.1;
                break;
            } case "Phoenix's Tail": {
                this.owner.lives += 3;
                this.owner.eRegenPoint += 0.25;
                break;
            } case "Binding Shots": {
                this.owner.inhibitor += 0.2;
                break;
            } case "Aspect of the Worm": {
                this.owner.staticRegen += 0.002;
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
            console.log("Item already max level");
            return;
        }
        switch(this.key){
            case "Yin-Yang Orb": {
                this.owner.shrink += 0.05;
                this.owner.refreshHitbox();
                this.owner.dodge += 0.01;
                break;
            } case "Zoomies": {
                this.owner.upgradeSpeed(0.06);
                this.owner.reloadHaste += 0.03;
                break;
            } case "Fortify": {
                this.owner.dmgRes += 0.02;
                break;
            } case "Light Dragon's Blessing": {
                this.owner.dmgRes += 0.07;
                this.owner.dmgCap -= 0.0125;
                break;
            } case "Vaccine": {
                this.owner.maxIFrames += 40;
                break;
            } case "Disproportionation": {
                this.owner.deferDamage += 0.06;
                break;
            } case "Void Dragon's Blessing": {
                this.owner.smite += 0.01;
                break;
            } case "Ultravibration": {
                this.owner.execute += 0.01;
                break;
            } case "Sticky Bomb": {
                this.owner.sticky += 20;
                break;
            } case "Cast Gun": {
                this.owner.conversion[0] += 10;
                this.owner.conversion[1] += 0.05;
                break;
            } case "Phoenix's Tail": {
                this.owner.eRegenPoint += 0.025;
                break;
            } case "Binding Shots": {
                this.owner.inhibitor += 0.02;
                break;
            } case "Aspect of the Worm": {
                this.owner.staticRegen += 0.0002;
                break;
            } default: {
                console.log("Cannot find item with name: " + this.key);
                break;
            }
        }
    }
}

