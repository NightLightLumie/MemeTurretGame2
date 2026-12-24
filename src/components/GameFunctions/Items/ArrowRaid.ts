import { GameScene } from "@/scenes/GameScene";
import { Player } from "../../Player";
import { Item } from "./Item";

import { SpellProjectile } from "@/components/WeaponFunctions/SpellProjectile";
import { randomSign } from "@/components/TurretMath";

export class ArrowRaid extends Item{
    private mode: number = 0;
    public damage: number = 395;
    private shots: number = 3;
    public dist: number = 0;
    public maxDist: number = 800;
    private fRad: number = 144; //super hacky
    constructor(scene: GameScene, p: Player, name: string, slot: number){
        super(scene, p, name, slot);
        this.tileType = "item_rd";
        this.cooldown = 10;
        this.maxCD = 1000;
    }

    levelUp(){
        if(this.level < this.maxLevel){
            this.level++;
            this.shots += 0.5;
        } else {
            console.log("Item already at max level.");
            return;
        }
    }

    fetchItemData(): number[] {
        return[this.damage*(1+this.owner.bonusSpellDamage), this.owner.getConversionDamage()];
    }

    shootArrows(){
        let flat = Math.trunc(this.shots);
        if(Math.random() < (this.shots - flat)){
            flat += 1;
        }

        let gx = this.owner.x + (Math.cos(this.owner.curGunAngle)*this.fRad);
        let gy = this.owner.y + (Math.sin(this.owner.curGunAngle)*this.fRad);
        let part = Math.PI/6;
        let dir = randomSign();
        let start = this.owner.curGunAngle-(dir*(part/2))
        let slice = dir*(part/(flat-1));
        for(let n = 0; n < flat; n++){
            let nm = "arrow";
            if((n%2) != 0){
                nm = "oddarrow";
            }
            this.scene.addPlayerProjectile(new SpellProjectile(this.scene,gx,gy,nm,start+(n*slice),this.owner.getActiveWeapon(),this,1));
        }
        this.scene.sound.play("arrowshot", {volume: 0.5});
        this.owner.bankedCasts++;
    }


    update(t: number, d: number){
        this.dist += this.owner.distanceElapsed;
        if(this.cooldown > 0){
            this.cooldown -= d;
            if(this.cooldown <= 0){
                this.cooldown = 0;
            }
        }
        if(this.dist >= this.maxDist) {
            if(this.cooldown <= 0){
                this.dist = 0;
                this.shootArrows();
                this.cooldown = this.maxCD;
            }
        }
    }

}