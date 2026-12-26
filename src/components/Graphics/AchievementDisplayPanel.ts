import { BaseScene } from "@/scenes/BaseScene";
import { Button } from "../WeaponFunctions/Button";

export class AchievementDisplayPanel extends Phaser.GameObjects.Container {
    private achImage: Phaser.GameObjects.Image;
    private achOver: Phaser.GameObjects.Image;
    private fadeTimer: [number, number] = [0,0];

    private fwButton: Button;
    private backButton: Button;

    private index: number;
    constructor(scene: BaseScene, x: number, y: number){
        super(scene,x,y);
    }
}