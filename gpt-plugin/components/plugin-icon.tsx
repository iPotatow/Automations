'use client';
import {useState} from 'react';
export default function PluginIcon({id,name,generation}:{id:string;name:string;generation?:string}){const [failed,setFailed]=useState(false);return <span className="plugin-icon">{failed?name.charAt(0):<img src={'./data/icons/'+id+'.webp'} loading="lazy" decoding="async" width={40} height={40} alt="" onError={()=>setFailed(true)}/>}</span>}
