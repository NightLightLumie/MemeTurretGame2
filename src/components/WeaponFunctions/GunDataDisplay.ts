import { UpgradeScene } from "@/scenes/UpgradeScene";
import { WeaponEntry } from "../DataTypes";
import { Weapon } from "./Weapon";
import { smartRound } from "../TurretMath";

export class GunDataDisplay extends Phaser.GameObjects.Container{
    public scene:UpgradeScene;

    public dicon: Phaser.GameObjects.Image;

    private ndisp: Phaser.GameObjects.Text;
    private class: Phaser.GameObjects.Text;
    private dtype: Phaser.GameObjects.Text;
    private dmg: Phaser.GameObjects.Text;
    private rof: Phaser.GameObjects.Text;
    private cap: Phaser.GameObjects.Text;
    private reload: Phaser.GameObjects.Text;
    private pierce: Phaser.GameObjects.Text;
    private acc: Phaser.GameObjects.Text;
    private dhit: Phaser.GameObjects.Text;
    private crit: Phaser.GameObjects.Text;
    private arpen: Phaser.GameObjects.Text;

    private pstitle: Phaser.GameObjects.Text;
    private psdesc: Phaser.GameObjects.Text;

    private sp: number = 24;

    private wrap: number = 472;

    constructor(scene:UpgradeScene,x:number,y:number){
        super(scene,x,y);
        this.scene=scene;

        this.ndisp = this.scene.addText({
			x: 0, y: 0, size: 36, color: "#FFFFFF", text: "",
		});
        this.ndisp.setWordWrapWidth(this.wrap);
        this.add(this.ndisp);

        this.class = this.scene.addText({
			x: 0, y: 46+0*(this.sp), size: 18, color: "#FFFFFF", text: "",
		});
        this.class.setWordWrapWidth(this.wrap);
        this.add(this.class);

        this.dtype = this.scene.addText({
			x: 0, y: 46+1*(this.sp), size: 18, color: "#FFFFFF", text: "",
		});
        this.dtype.setWordWrapWidth(this.wrap);
        this.add(this.dtype);
        this.dicon = this.scene.add.image(0,0,"fire");
        this.add(this.dicon);
        this.dmg = this.scene.addText({
			x: 0, y: 56+2*(this.sp), size: 18, color: "#FFFFFF", text: "",
		});
        this.dmg.setWordWrapWidth(this.wrap);
        this.add(this.dmg);

        this.rof = this.scene.addText({
			x: 0, y: 56+3*(this.sp), size: 18, color: "#FFFFFF", text: "",
		});
        this.rof.setWordWrapWidth(this.wrap);
        this.add(this.rof);

        this.cap = this.scene.addText({
			x: 0, y: 56+4*(this.sp), size: 18, color: "#FFFFFF", text: "",
		});
        this.cap.setWordWrapWidth(this.wrap);
        this.add(this.cap);

        this.reload = this.scene.addText({
			x: 0, y: 56+5*(this.sp), size: 18, color: "#FFFFFF", text: "",
		});
        this.reload.setWordWrapWidth(this.wrap);
        this.add(this.reload);

        this.pierce = this.scene.addText({
			x: 0, y: 56+6*(this.sp), size: 18, color: "#FFFFFF", text: "",
		});
        this.pierce.setWordWrapWidth(this.wrap);
        this.add(this.pierce);

        this.acc = this.scene.addText({
			x: 0, y: 56+7*(this.sp), size: 18, color: "#FFFFFF", text: "",
		});
        this.acc.setWordWrapWidth(this.wrap);
        this.add(this.acc);

        this.dhit = this.scene.addText({
			x: 0, y: 56+8*(this.sp), size: 18, color: "#FFFFFF", text: "",
		});
        this.dhit.setWordWrapWidth(this.wrap);
        this.add(this.dhit);

        this.crit = this.scene.addText({
			x: 0, y: 56+9*(this.sp), size: 18, color: "#FFFFFF", text: "",
		});
        this.crit.setWordWrapWidth(this.wrap);
        this.add(this.crit);

        this.arpen = this.scene.addText({
			x: 0, y: 56+10*(this.sp), size: 18, color: "#FFFFFF", text: "",
		});
        this.arpen.setWordWrapWidth(this.wrap);
        this.add(this.arpen);


        this.pstitle = this.scene.addText({
			x: 0, y: 100+10*(this.sp), size: 26, color: "#FFFFFF", text: "",
		});
        this.pstitle.setWordWrapWidth(this.wrap);
        this.add(this.pstitle);

        this.psdesc = this.scene.addText({
			x: 0, y: 150+10*(this.sp), size: 18, color: "#FFFFFF", text: "",
		});
        this.psdesc.setWordWrapWidth(this.wrap);
        this.add(this.psdesc);
    }



    /*
        {name: "default", index: 0, level: 0, maxlv: 10, lvcap: 10, desc: ""},
        {name: "Impact", index: 1, level: 0, maxlv: 10, lvcap: 10, desc: "Increased base damage."}, //base damage, +10% each
        {name: "Barrage", index: 2, level: 0, maxlv: 10, lvcap: 10, desc: "Increased rate of fire."}, //RoF, +10% each
        {name: "Magazine", index: 3, level: 0, maxlv: 10, lvcap: 10, desc: "Additional magazine capacity."}, //Capacity, +10% each
        {name: "Swiftload", index: 4, level: 0, maxlv: 10, lvcap: 10, desc: "Reduced reload speed."}, //Reload, -5% each
        {name: "Melter", index: 5, level: 0, maxlv: 10, lvcap: 10, desc: "Additional damage over time."}, //DoT damage, +10% each
        {name: "Flaying", index: 6, level: 0, maxlv: 10, lvcap: 10, desc: "Ignores a portion of resistances."}, //Armor pen, +1/+5% each
        {name: "Razor Shot", index: 7, level: 0, maxlv: 10, lvcap: 10, desc: "Increased on-hit damage."}, //On hit damage, +10% each
        {name: "Demolition", index: 8, level: 0, maxlv: 10, lvcap: 10, desc: "Enlarged blast radius."}, //Blast radius, +5% each
        {name: "Penetrator", index: 9, level: 0, maxlv: 10, lvcap: 10, desc: "Increases penetration capability."}, //Pierce, +10% each
        {name: "Concentration", index: 10, level: 0, maxlv: 10, lvcap: 10, desc: "Narrowed accuracy cone."}, //Accuracy cone, -5% each
        {name: "Critical Eye", index: 11, level: 0, maxlv: 10, lvcap: 10, desc: "Additional base critical hit chance."}, //Crit chance, +2.5% each
        {name: "Merciless", index: 12, level: 0, maxlv: 10, lvcap: 10, desc: "Increased critical hit damage."}, //Crit damage, +10% each
        {name: "Trickshot", index: 13, level: 0, maxlv: 10, lvcap: 10, desc: "Additional direct hit chance."}, //Direct shot (+50% dmg) chance, +5% each
        {name: "Focus", index: 14, level: 0, maxlv: 10, lvcap: 10, desc: "Increased special shot recharge and rate of fire."}, //Special ammo recharge rate and RoF, +10% each
        {name: "Tactician", index: 15, level: 0, maxlv: 10, lvcap: 10, desc: "Increased special shot damage."}, //Special ammo damage, +10% each
        {name: "Power Assist", index: 16, level: 0, maxlv: 10, lvcap: 10, desc: "Reduced movement penalty."}, //reduces movement penalty, -5% each
        {name: "Slayer", index: 17, level: 0, maxlv: 10, lvcap: 10, desc: "Increased damage to bosses and elite enemies."}, //Boss and elite damage, +2.5% each
        {name: "CUSTOM", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""},
*/

    xredraw(tmp:WeaponEntry): WeaponEntry{
        let e = this.scene.masterData.loadGun(tmp);
        let ag = this.scene.masterData.inv.augmentToArray(tmp.augs);
        let wp = new Weapon(this.scene,e,tmp.augs);
        this.ndisp.setText(e.name);
        this.class.setText("Weapon Class: " + this.fullClassName(wp.wp.class));
        this.dtype.setText("Damage Type:     " + this.fullTypeName(wp.wp.ele));
        this.dicon.setPosition(this.dtype.x +154+14, this.dtype.y+11);
        this.dicon.setTexture(this.iconName(wp.wp.ele));
        let dtg = ""
        if(e.shots == 1){
            dtg = ("Damage: " + smartRound(wp.damage));
        } else {
            dtg = ("Damage: " + smartRound(wp.damage) + " x " + wp.shots + "");
        }
        if((wp.onHit > 0)){
            dtg += "  ";
            dtg += ("On-Hit: " + smartRound(wp.onHit));
        }
        this.dmg.setText(dtg);
        let drf = "Cycle Rate: " + smartRound(wp.rof);
        if(wp.burstData[0] > 1){
            drf += " x " + wp.burstData[0];
        }
        drf += " / sec";
        this.rof.setText(drf);

        let ctt = ("Capacity: " + wp.maxAmmo);
        let spd = 0;
        if(wp.speed != 1){
            spd = 100*(wp.speed-1);
            ctt += ("  " + "Movement: ");
            if(spd >= 0){
                ctt += "+";
            }
            ctt += smartRound(spd) +" %";  
        }
        this.cap.setText(ctt);
        this.reload.setText("Reload Time: " + smartRound(wp.maxLoad/1000) + " sec");
        if(e.rad > 1){
            let io = ""
            if(e.pen > 1) {
                io += "Pierce: " + smartRound(wp.pierce);
                io += "  ";
            }
            io += "Blast Radius: " + smartRound(wp.blast);
            this.pierce.setText(io);
        } else {
            this.pierce.setText("Pierce: " + smartRound(wp.pierce));
        }
        let deg = "";
        if(e.type == 10) {}
        this.acc.setText("Accuracy Cone: " + smartRound(wp.acc) + " deg");
        let dttxt = "Direct Hit: " + smartRound(100*wp.dh) + "%";
        if(wp.dotStats.key != "default"){
            dttxt += "  ";
            dttxt += "DoT: " + smartRound(wp.dotStats.initDamage) +" / " + smartRound((wp.dotStats.initTicks*wp.dotStats.tickTime)/1000) + " sec";
        }
        this.dhit.setText(dttxt);
        this.crit.setText("Crit Chance/Damage: " + smartRound(100*wp.crit[0]) + "% / " + smartRound(100*wp.crit[1]) + "%");
        this.arpen.setText("Armor Penetration: " + (wp.arpen[0]) + " / " + smartRound(100*wp.arpen[1]) + "%");
        if(tmp.passives.length > 0){
            let pst = "";
            let count = 0;
            for(let px = 0; px < tmp.passives.length; px++){
                if(tmp.passives[px].activated) {
                    pst += (""+tmp.passives[px].name+": "+tmp.passives[px].desc);
                    count++;
                    switch(tmp.passives[px].name){
                        case "Romp": {
                            pst+= ("true damage equal to "+smartRound(10*(1+(ag[18]*0.25))) + "x the pre-augment base damage.");
                            break;
                        } default: {
                            break;
                        }
                    }
                    pst+= (""+"\n"+"\n");
                } else if (count <= 0) {
                    pst += (""+"\n"+"\n");
                    pst += (""+"???");
                    pst+= (""+"\n"+"\n");
                } else {
                    pst += (""+"???");
                    pst+= (""+"\n"+"\n");
                }
            }
            this.psdesc.setText(pst);
            if(count > 0) {
                this.pstitle.setText("Passive Abilities: ");
            } else {
                this.pstitle.setText("Passive Abilities Not Unlocked ");
            }
        } else {
            this.pstitle.setText("");
            this.psdesc.setText("");
        }
        return tmp;
    }

    fullClassName(n: string): string{
        switch(n){
            case "pistol": {
                return "Sidearm";
            } case "smg": {
                return "Submachine Gun";
            } case "shotgun": {
                return "Shotgun";
            } case "sniper": {
                return "Sniper Rifle";
            } case "assault": {
                return "Assault Rifle";
            } case "lmg": {
                return "Light Machine Gun";
            } case "rocket": {
                return "Rocket Launcher";
            } case "jet": {
                return "Beam Weapon";
            } case "blaster":{
                return "Blaster"
            } default: {
                return "Special Weapon"
            }
        }
    }

    fullTypeName(n: string): string {
        switch(n){
            case "kinetic": {
                return "Kinetic";
            } case "fire": {
                return "Incendiary";
            } case "plasma": {
                return "Plasma";
            } case "thunder": {
                return "Shock";
            } case "ice": {
                return "Freeze";
            } case "acid": {
                return "Corrosion";
            } default : {
                return "Pure";
            }
        }
    }

    iconName(n: string): string {
        //console.log("Type: " + n);
        switch(n){
            case "kinetic": {
                return "kinetic";
            } case "fire": {
                return "fire";
            } case "plasma": {
                return "plasma";
            } case "thunder": {
                return "thunder";
            } case "ice": {
                return "ice";
            } case "acid": {
                return "chemical";
            } default : {
                return "specialdmg";
            }
        }
    }
}