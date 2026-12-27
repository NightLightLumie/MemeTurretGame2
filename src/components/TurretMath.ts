export function getAngleToward(obj: Phaser.GameObjects.Container | number[], target: Phaser.GameObjects.Container | number[]): number{
    let p1 = [0,0];
    let p2 = [0,0];
    if(obj instanceof Phaser.GameObjects.Container){
        p1 = [obj.x, obj.y];
    } else {
        p1 = obj;
    }
    if(target instanceof Phaser.GameObjects.Container){
        p2 = [target.x, target.y];
    } else {
        p2 = target;
    }
    return Math.atan2((p2[1]-p1[1]),(p2[0]-p1[0]));
}

export function getDistance(obj: Phaser.GameObjects.Container | number[], target: Phaser.GameObjects.Container | number[]): number{
    let p1 = [0,0];
    let p2 = [0,0];
    if(obj instanceof Phaser.GameObjects.Container){
        p1 = [obj.x, obj.y];
    } else {
        p1 = obj;
    }
    if(target instanceof Phaser.GameObjects.Container){
        p2 = [target.x, target.y];
    } else {
        p2 = target;
    }
    return Math.sqrt(Math.pow(p2[0]-p1[0],2)+Math.pow(p2[1]-p1[1],2));
}

export function smartRound(n: number): string{
    let rr = n*100;
    rr = Math.round(rr);
    if((rr % 100) == 0){
        return ""+Math.trunc(rr/100);
    } else if ((rr % 10) == 0) {
        rr = Math.trunc(rr*0.1)/10;
        return ""+(rr);
    } else {
        return (rr/100).toFixed(2);
    }
}

export function clampAngleRad (n: number): number{
    //limits angle to -Math.PI / +Math.PI
    if(n > (Math.PI)){
        n = n%(2*Math.PI);
        if(n > Math.PI){
            n = -1*((2*Math.PI)-n);
        }
        return n;
    } else if (n < (-1*Math.PI)){
        n = n%(2*Math.PI);
        if(n < (-1*Math.PI)){
            n = -1*((-2*Math.PI)-n);
        }
        return n;
    } else {
        return n;
    }
}

export function clampAngleDeg (n: number): number{
    //limits angle to -Math.PI / +Math.PI
    if(n > (180)){
        n = n%(2*180);
        if(n > 180){
            n = -1*((2*180)-n);
        }
        return n;
    } else if (n < (-1*180)){
        n = n%(2*180);
        if(n < (-1*180)){
            n = -1*((-2*180)-n);
        }
        return n;
    } else {
        return n;
    }
}

export function randomSign(): number{
    if(Math.random() < 0.5){
        return 1;
    } else {
        return -1;
    }
}

export function maxFrom(n: number[]): number{
    let m = Phaser.Math.MIN_SAFE_INTEGER;
    n.forEach((nx) => {
        if(nx > m) {
            m = nx;
        }
    });
    return m;
}

/*
export function findSignedTurn(ang: number){ // returns signed, if + you need to turn in a positive direction
    if(((ang > 0) && (this.vangle > 0)) || ((ang <= 0) && (this.vangle <= 0))){
        return ang - this.vangle;
    } else if ((Math.abs(ang) < (Math.PI/2)) && (Math.abs(this.vangle) < (Math.PI/2))){
        return ang - this.vangle;
    } else {
        let pside = Math.abs(ang)+Math.abs(this.vangle);
        let nside = (2*Math.PI)-pside;
        if(pside < nside){
            if(this.vangle > ang){
                return -1*pside;
            } else {
                return pside;
            }
        } else {
            if(this.vangle < ang){
                return -1*nside;
            } else {
                return nside;
            }
        }
    }
}
*/