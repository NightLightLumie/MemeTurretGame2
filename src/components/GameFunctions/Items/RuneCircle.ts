import { DamageInstance, GameScene } from "@/scenes/GameScene";
import { Player } from "../../Player";
import { Item } from "./Item";

import { SpellProjectile } from "@/components/WeaponFunctions/SpellProjectile";
import { ScalingEffect } from "@/components/Graphics/ScalingEffect";

export class RuneCircle extends Item{
    public percent: number = 2;
    private dmgRadius: number = 750;
    private fRad: number = 144; //super hacky
    constructor(scene: GameScene, p: Player, name: string, slot: number){
        super(scene, p, name, slot);
        this.tileType = "item_rd";
        this.cooldown = 10;
        this.maxCD = 5000;
    }


    levelUp(){
        if(this.level < this.maxLevel){
            this.level++;
            this.percent += 0.8;
            this.cooldown = this.cooldown/this.maxCD;
            this.maxCD -= 300;
            this.cooldown *= this.maxCD;
        } else {
            console.log("Item already at max level.");
            return;
        }
    }

    fetchItemData(): number[] {
        return[this.percent*this.owner.health*(1+this.owner.bonusSpellDamage), this.owner.getConversionDamage()];
    }

    shock(){
        let dlist: DamageInstance[] = [];
        dlist.push({amt: this.percent*this.owner.health*(1+this.owner.bonusSpellDamage), type: "spell", tags: ["spell","aoe"]});
        let gd = this.owner.getConversionDamage();
        if(gd > 0){
            dlist.push({amt: gd, type: "gun", tags: ["gun","aoe", "onhit"]});
        }

        this.scene.simpleExplode(dlist,this.owner.x,this.owner.y,this.dmgRadius);
        let i = 360;
        if(Math.random()<0.5){
            i *= -1;
        }
        this.scene.addHitEffect(new ScalingEffect(this.scene,this.owner.x,this.owner.y,"bigrune",500,Math.random()*360,i,[2*this.dmgRadius/400,2*this.dmgRadius/400],[1,0],"follow"));
        this.scene.sound.play("runethud", {volume: 0.75});
        this.owner.bankedCasts++;
    }


    update(t: number, d: number){
        if(this.cooldown > 0){
            this.cooldown -= d;
            if(this.cooldown <= 0){
                this.shock();
                this.cooldown = this.maxCD;
            }
        }
    }

}