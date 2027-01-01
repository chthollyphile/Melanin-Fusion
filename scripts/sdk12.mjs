import assert from 'node:assert/strict';
import { readFileSync, copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { rebuild } from './rebuild.mjs';

// The stable runtime is the tested RC3 artifact. Changes to any SDK file require a new release.
export const name='Melanin-Fusion-5', version='1.2.0';
export const base='source/system/experiments/'+name;
export const original='models/'+name;
export const out='tmp/folia-sdk-1.2.0';
export const read=p=>readFileSync(p,'utf8');
export const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');

export async function bundle(root) {
    assert(!existsSync(root+'/READY.json'));
    const dir=root+'/'+name;
    const spec=JSON.parse(read('research/artifacts.json'))[name];
    assert.equal(spec.runtimeVersion,version);
    const rc=JSON.parse(read('research/results/fusion5/rendering-rc3.json'));
    assert.equal(spec.promotedFrom.version,rc.model);
    assert.equal(Object.keys(spec.files).length,5);
    await rebuild(dir);
    for(const [file,item] of Object.entries(spec.files)){
        assert.deepEqual(rc.files[name+'/'+file],item);
        assert.equal(hash(dir+'/'+file),item.sha256);
    }
    for(const file of ['NOTICE.md','LICENSE.md','OFFICIAL-GRANT.md']) copyFileSync(file,root+'/'+file);
    mkdirSync(root+'/licenses',{recursive:true});
    for(const file of ['MIT.txt','CC-BY-NC-ND-4.0.txt','FOLIA-COMPONENTS.md','AGPL-3.0.txt','CC-BY-NC-SA-4.0.txt'])
        copyFileSync('licenses/'+file,root+'/licenses/'+file);
    return dir;
}
