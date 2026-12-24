import { GameScene } from "@/scenes/GameScene";
import { Player } from "../../Player";
import { Item } from "./Item";
import { Shuriken } from "@/components/WeaponFunctions/Shuriken";

export class Fidgeter extends Item{
    public damage: number = 150;
    public storedHits: number = 0;
    constructor(scene: GameScene, p: Player, name: string, slot: number){
        super(scene, p, name, slot);
        this.tileType = "item_rd";
        this.cooldown = 10;
        this.maxCD = 4000;
    }

    levelUp(){
        if(this.level < this.maxLevel){
            this.level++;
            this.damage += 30;
            this.cooldown = this.cooldown/this.maxCD;
            this.maxCD -= 300;
            this.cooldown *= this.maxCD;
        } else {
            console.log("Item already at max level.");
            return;
        }
    }

    fetchItemData(): number[] {
        return[this.damage*(1+this.owner.bonusSpellDamage), this.owner.getConversionDamage()];
    }

    shootShuriken(){
        this.owner.bankedCasts++;
        this.scene.addPlayerProjectile(new Shuriken(this.scene, this.scene.player.x, this.scene.player.y, "shuriken", 0, this.owner.getActiveWeapon(), this, 1));
    }

    shootMulti(){
        let dn = (0.15*this.scene.player.maxHP);
        let ct = Math.trunc(this.storedHits/dn);

        for(let n = 0; n < ct; n++){
            this.owner.bankedCasts++;
            this.shootShuriken();
        }
        this.storedHits -= (ct*dn);
    }

    update(t: number, d: number){
        if(this.storedHits > (0.15*this.scene.player.maxHP)){
            this.shootMulti();
        }
        if(this.cooldown > 0){
            this.cooldown -= d;
            if(this.cooldown <= 0){
                this.cooldown += this.maxCD;
                this.shootShuriken();
                this.shootShuriken();
            }
            return;
        }
    }

}