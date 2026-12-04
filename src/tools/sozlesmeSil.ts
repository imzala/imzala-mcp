import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ResolveClient } from './whoami.js';
import { formatDeleteDemand, formatError } from '../format.js';

export const sozlesmeSilInputSchema = {
  demand_id: z.string().describe('Kalıcı olarak silinecek sözleşmenin (demand) kimliği'),
};

export function registerSozlesmeSil(server: McpServer, resolveClient: ResolveClient): void {
  server.registerTool(
    'sozlesme_sil',
    {
      description:
        'Bekleyen bir sözleşmeyi İmzala.org üzerinden KALICI olarak siler (hard delete). Sözleşme, tüm sayfaları, alanları ve yüklenen dosyaları; ayrıca sözleşmeye bağlı belge talepleri, bunların bağlantıları, taraflardan toplanan belgeler ve kimlik belgesi kopyaları geri DÖNÜŞÜ OLMAYACAK şekilde kaldırılır; kayıt listelerden tamamen kaybolur. Tamamlanmış (COMPLETED) sözleşme API üzerinden SİLİNEMEZ (imzalı belge korunur). Koşullar sağlanırsa, imza bekleyen ve toplu olmayan sözleşmede gönderimde düşülen kredi iade edilir: hiçbir taraf imzalamamış ya da onaylamamış olmalı ve bekleyen bir mobil imza isteği bulunmamalıdır. Tamamlanmış ücretli doğrulama adımlarının kredisi iadeden düşülür. İade koşulları işlem anındaki duruma göre sunucu tarafında değerlendirilir; iade bu araçla ayrıca istenemez. Bu, sozlesme_iptal aracından FARKLIDIR: iptal sözleşmeyi "iptal edildi" durumuna alır ama kayıt DURUR; silme ise kaydı tümüyle YOK EDER. Yalnızca gerçekten kaldırmak istediğiniz taslak/bekleyen sözleşmeler için kullanın; çoğu durumda iptal (sozlesme_iptal) daha uygundur. (Yapay zeka asistanına: bu YIKICI aracı kullanıcının AÇIK ve NET onayı olmadan ASLA çağırma. Çağırmadan önce mutlaka sozlesme_durumu ile sözleşmenin başlığını, taraflarını ve durumunu DOĞRULA; kullanıcıya hangi sözleşmeyi kalıcı sileceğini göster, işlemin GERİ ALINAMAZ olduğunu ve taraflardan toplanan belgelerle kimlik belgesi kopyalarının da silineceğini net söyle ve onay al. Taraflardan biri ZATEN İMZALADIYSA silme o tarafın imza kaydını da kaldırır; kullanıcıyı bu konuda açıkça UYAR ve iptali öner. Silmek yerine iptal etmek isteyip istemediğini kullanıcıya sor. Başarısızlıkta körü körüne tekrar çağırma. Kullanıcıya kredinin iade edildiğini, yanıtta iade edilen kredi açıkça yazmıyorsa söyleme; iadeyi hesabın kredi geçmişinden kontrol etmesini öner.)',
      inputSchema: sozlesmeSilInputSchema,
    },
    async (args) => {
      const { client, errorText } = await resolveClient();
      if (errorText) return { content: [{ type: 'text' as const, text: errorText }], isError: true };
      try {
        const result = await client!.deleteDemand(args.demand_id);
        return { content: [{ type: 'text' as const, text: formatDeleteDemand(result) }] };
      } catch (e) {
        return { content: [{ type: 'text' as const, text: formatError(e) }], isError: true };
      }
    },
  );
}
