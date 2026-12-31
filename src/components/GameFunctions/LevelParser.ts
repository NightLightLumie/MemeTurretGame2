import { LevelEntry, Levels } from "./Levels";
import { GameScene } from "@/scenes/GameScene";

export class LevelParser {
    public scene: GameScene;
    public loadedLevel: LevelEntry[] = [];
    public iTimer: number[] = [0,0];
    public iVar: number = 0;
    public iState: number = 0;
    public lVar: number = 0;
    public loopTimers: number[][] = [];
    public index: number = 0;
    public keyBase: Map<string,number>;

    public deleteFlag: boolean = false;


    constructor(scene: GameScene, lvl: LevelEntry[]){
        this.scene = scene;
        this.loadedLevel = lvl;
        this.keyBase = new Map();
        for(let n = 0; n < this.loadedLevel.length; n++){
            if(this.loadedLevel[n].key != ""){
                this.keyBase.set(this.loadedLevel[n].key, n);
            }
        }
    }

    update(t: number, d: number){
        if((this.index < this.loadedLevel.length) && (this.index >= 0)){
            let a = this.loadedLevel[this.index];
            this.parse(d, a.cmd, a.args, a.cond);
        } else {
            console.log("Level parser index out of bounds of level commands. This may happen if you did not include an ''end'' or ''loop'' statement at the end of your level commands.");
            this.deleteFlag = true;
        }
    }

    parse(d: number, str: string[], args: number[], cond: boolean[]){
        if(str.length < 1){
            console.log("Tried to parse empty command argument.");
            this.deleteFlag = true;
            return;
        }
        switch(str[0]){
            case "spawn": { //cmd [***, enemy type, spawn type], args [amount of enemies, amount of times to spawn, spawning timer]
                if(args[1] <= 1) {
                    this.addEnemy(str[1],args[0], str[2]);
                    this.index++;
                    break;
                } else {
                    if(this.iVar > 0){
                        if(this.iTimer[0] <= 0){
                            this.addEnemy(str[1],args[0], str[2]);
                            this.iVar--;
                            this.iTimer[0] = this.iTimer[1];
                            if(this.iVar <= 0) {
                                this.iVar = 0;
                                this.iTimer = [0,0];
                                this.index++;
                            }
                            break;
                        } else {
                            this.iTimer[0] -= d;
                            break;
                        }
                    } else {
                        this.iVar = args[1];
                        this.iTimer[1] = args[2];
                        this.iTimer[0] = 0;
                        break;
                    }
                }
            } case "spawnBoss":{
                this.scene.spawnBoss(str[1],str[2],args[0]);
                    this.index++;
                break;
            } case "wait": {
                if((this.iTimer[0] <= 0) && (this.iVar <= 0)) {
                    this.iTimer = [args[0], args[0]];
                    this.iVar = 1;
                    break;
                } else if ((this.iVar >= 0) && (this.iTimer[0] <= 0)) {
                    this.iVar = 0;
                    this.iTimer = [0,0];
                    this.index++;
                    break;
                } else if ((this.iVar >= 0) && (this.iTimer[0] >=0)){
                    this.iTimer[0] -= d;
                    if(this.iTimer[0] <= 0){
                        this.iTimer[0] = 0;
                    }
                    break;
                } else {
                    this.iVar = 0;
                    this.iTimer = [0,0];
                    this.index++;
                    break;
                }
            } case "loop": { //args[where to jump, amount of loops, loop variable id]
                if(args[1] <= 1){
                    this.index = args[0];
                    break;
                } else {
                    this.decrementLoop(args);
                    break;
                }
            }  case "loopByKey": { //str[command, where to jump], [amount of loops, loop variable id]
                let ix = this.fetchIndex(str[1]);
                if(args[1] < 2){
                    this.index = ix;
                    break;
                } else {
                    this.decrementLoop([ix].concat(args));
                    break;
                }
            } case "setDifficulty": {
                if(args.length > 0){
                    this.scene.difficulty = args[0];
                }
                this.index++;
                break;
            } case "incDifficulty": {
                if(args.length > 0){
                    let aa = false;
                    if(cond[0] == true){
                        aa = true;
                    }
                    this.scene.incDifficulty(args[0], aa);
                }
                this.index++;
                break;
            } case "waitEnemies":{
                if(this.scene.checkEnemies()){
                    this.index++;
                } else {
                    break;
                }
            } case "endStage": {
                break;
            } case "skip": {
                this.index = args[0];
                break;
            }  case "skipByKey": {
                this.index = this.fetchIndex(str[1]);
                break;
            } case "diffGate": {
                if(this.scene.difficulty > args[0]){
                    this.index++;
                } else {
                    if(str.length > 1){
                        this.index = this.fetchIndex(str[1]);
                    } else {
                        this.index = args[1];
                    }
                }
                break;
            } case "end": {
                this.deleteFlag = true;
                break;
            } default: {
                break;
            }
        }
    }

    decrementLoop(n: number[]){
        let found = false;
		for(let h = (this.loopTimers.length-1); h >= 0; h--){
            if(this.loopTimers[h][0] == n[2]){
                if(this.loopTimers[h][1] <= 0){
                    this.loopTimers.splice(h,1);
                    this.index++;
                    return;
                }
                this.loopTimers[h][1] -= 1;
                this.index = n[0];
                found = true;
            }
		}
        if(!found) {
            this.loopTimers.push([n[2],n[1]-1]);
            this.index = n[0];
            return;
        } else {
            return;
        }
    }

    fetchIndex(k: string): number{
        if(this.keyBase.has(k)){
            let n = this.keyBase.get(k) ?? 0;
            return n;
        } else {
            return 0;
        }
    }

    spawn(){
        
    }

    addEnemy(id: string, amount: number, spawntype: string = "x"): boolean{
        this.scene.spawnEnemies(amount, spawntype,id,1);
        return false;
    }
}