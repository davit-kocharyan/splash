import {readFileSync} from 'node:fs';
import ts from 'typescript';
const cache=new Map();
export function moduleURL(path){
 const key=path.href;if(cache.has(key))return cache.get(key);
 const source=readFileSync(path,'utf8');let {outputText}=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}});
 outputText=outputText.replace(/from ['"](\.\.?\/[^'"]+)['"]/g,(_,relative)=>`from '${moduleURL(new URL(relative.endsWith('.ts')?relative:relative+'.ts',path))}'`);
 const url='data:text/javascript;base64,'+Buffer.from(outputText).toString('base64');cache.set(key,url);return url;
}
export async function loadTS(relative){return import(moduleURL(new URL(relative,import.meta.url)))}
