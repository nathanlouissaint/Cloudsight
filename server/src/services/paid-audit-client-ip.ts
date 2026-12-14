import { BlockList, isIP } from 'node:net'
import type { Request } from 'express'

function normalizedIp(value: string) { const v=value.trim().replace(/^::ffff:/i,'');return isIP(v)?v:null }
export function paidAuditClientIp(req: Pick<Request,'headers'|'socket'>, trustedRanges: string | undefined, production: boolean): string | null {
  const peer=normalizedIp(req.socket.remoteAddress || '')
  if(!peer)return null
  if(!production && !trustedRanges)return peer
  if(!trustedRanges)return null
  const block=new BlockList()
  try {
    for(const raw of trustedRanges.split(',')) {
      const [address,prefixText,...extra]=raw.trim().split('/')
      const ip=normalizedIp(address);if(!ip || extra.length)return null
      const family=isIP(ip);const prefix=prefixText===undefined?(family===4?32:128):Number(prefixText)
      if(!Number.isInteger(prefix) || prefix<=0 || prefix>(family===4?32:128))return null
      block.addSubnet(ip,prefix,family===4?'ipv4':'ipv6')
    }
  } catch { return null }
  const trusted=(ip:string)=>block.check(ip,isIP(ip)===4?'ipv4':'ipv6')
  if(!trusted(peer))return null
  const forwarded=req.headers['x-forwarded-for'];if(typeof forwarded!=='string' || !forwarded.trim())return null
  const chain=forwarded.split(',').map(normalizedIp);if(chain.some(ip=>!ip))return null
  for(let i=chain.length-1;i>=0;i--) { const candidate=chain[i]!; if(!trusted(candidate))return candidate }
  return null
}
