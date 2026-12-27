//a smarter person would just use {x: number, y: number} as the input but i already wrote it and am too lazy to change it
export function positionFromObject(obj: Phaser.GameObjects.Container | [number,number]): [number,number] {
    if(obj instanceof Phaser.GameObjects.Container){
        return [obj.x, obj.y];
    } else {
        return obj;
    }
}

export function getAngleToward(obj: Phaser.GameObjects.Container | [number,number], target: Phaser.GameObjects.Container | [number,number]): number{
    let p1 = positionFromObject(obj);
    let p2 = positionFromObject(target);
    return Math.atan2((p2[1]-p1[1]),(p2[0]-p1[0]));
}

export function getDistance(obj: Phaser.GameObjects.Container | [number,number], target: Phaser.GameObjects.Container | [number,number]): number{
    let p1 = positionFromObject(obj);
    let p2 = positionFromObject(target);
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

export function generateLightningPath(begin: Phaser.GameObjects.Container | [number,number], end: Phaser.GameObjects.Container | [number, number],
    split: number, lateralVariance: number): [number,number][]{
        let spos: [number, number] = positionFromObject(begin);
        let epos: [number, number] = positionFromObject(end);
        let a: number = getAngleToward(begin,end);
        let dist: number = getDistance(begin,end);
        let sdir: number = randomSign();
        let count: number = Math.trunc(dist/split);
        let space: number = dist/count;
        //console.log("Generating " + count + " points with " + dist + " distance, and " + split + " spacing, adjusted to " + space);
        let points: [number, number][] = [spos];
        if(count <= 1){
            points.push(epos);
            return points;
        } else {
            for(let n = 0; n < (count-1); n++){
                let newpoint: [number,number] = [spos[0]+((n+1)*space*Math.cos(a)), spos[1]+((n+1)*space*Math.sin(a))]; // make point at 1 space away from beginning
                let distadj = randomSign()*Math.random()*space*0.75; // randomly shift points forward or back
                newpoint[0] += distadj*Math.cos(a);
                newpoint[1] += distadj*Math.sin(a);
                let offs = Math.random()*sdir*lateralVariance; // randomly shift points perpendicularly
                newpoint[0] += offs*Math.cos(a+(Math.PI/2));
                newpoint[1] += offs*Math.sin(a+(Math.PI/2));
                points.push(newpoint);
                sdir *= -1;
            }
            points.push(epos);
            return points;
        }
        //generate points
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