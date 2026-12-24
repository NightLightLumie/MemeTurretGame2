import { GameScene } from "@/scenes/GameScene";
import { Player } from "../../Player";
import { Item } from "./Item";

import { SpellProjectile } from "@/components/WeaponFunctions/SpellProjectile";
import { FlakBurst } from "@/components/Graphics/FlakBurst";

export class RatFlak extends Item{
    public damage: number = 85;
    public flakamt: number = 2;
    constructor(scene: GameScene, p: Player, name: string, slot: number){
        super(scene, p, name, slot);
        this.tileType = "item_rd";
        this.cooldown = 10;
        this.maxCD = 750;
    }

    levelUp(){
        if(this.level < this.maxLevel){
            this.level++;
            this.flakamt += 1;
            this.damage += 2;
            this.cooldown = this.cooldown/this.maxCD;
            this.maxCD -= 50;
            this.cooldown *= this.maxCD;
        } else {
            console.log("Item already at max level.");
            return;
        }
    }

    fetchItemData(): number[] {
        return[this.damage*(1+this.owner.bonusSpellDamage), this.owner.getConversionDamage()];
    }

    shootFlak(){
        this.owner.bankedCasts++;
        this.scene.addHitEffect(new FlakBurst(this.scene,this.scene.player.trackedCursor[0],this.scene.player.trackedCursor[1],this,this.flakamt));
    }

    update(t: number, d: number){
        if(this.cooldown > 0){
            this.cooldown -= d;
            if(this.cooldown <= 0){
                this.cooldown += this.maxCD;
                this.shootFlak();
            }
            return;
        }
    }

}