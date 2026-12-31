import {spawnSync} from 'node:child_process'
if(process.env.GITHUB_ACTIONS){
 const result=spawnSync(process.execPath,[process.env.npm_execpath,'audit','--audit-level=high'],{stdio:'inherit'})
 if(result.status!==0)console.log('::warning::Revise o relatório do npm audit antes da distribuição em produção.')
}
