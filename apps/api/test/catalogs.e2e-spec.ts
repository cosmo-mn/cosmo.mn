import { uploadTestImage, uploadTestPdf } from './helpers/fixtures';
import { createTestApp, TestContext } from './helpers/test-app';

describe('Catalogs', () => {
  let context: TestContext;

  beforeAll(async () => {
    context = await createTestApp();
  });

  afterAll(async () => {
    await context.app.close();
  });

  async function createCatalog(
    title: string,
    extra: Record<string, unknown> = {},
  ) {
    const fileId = await uploadTestPdf(context);

    return context.admin
      .post('/admin/catalogs')
      .send({ fileId, translations: [{ locale: 'mn', title }], ...extra })
      .expect(201);
  }

  it('PDF файлыг хүлээж авна, PDF биш файлыг татгалзана', async () => {
    const fileId = await uploadTestPdf(context);
    const files = await context.admin.get('/admin/media').expect(200);

    expect(
      files.body.items.map((item: { id: number }) => item.id),
    ).not.toContain(fileId);

    await context.admin
      .post('/admin/media')
      .attach('file', Buffer.from('<html>not a pdf</html>'), {
        filename: 'fake.pdf',
        contentType: 'application/pdf',
      })
      .expect(400);
  });

  it('нийтэд орчуулсан нэр, файлын хаягтай буцаана', async () => {
    const fileId = await uploadTestPdf(context);
    await context.admin
      .post('/admin/catalogs')
      .send({
        fileId,
        translations: [
          { locale: 'mn', title: 'Ахуйн бүтээгдэхүүн' },
          { locale: 'en', title: 'Household products' },
        ],
      })
      .expect(201);

    const english = await context.guest
      .get('/public/catalogs?locale=en')
      .expect(200);
    expect(english.body).toContainEqual({
      id: expect.any(Number),
      title: 'Household products',
      fileUrl: expect.stringMatching(/^\/uploads\/documents\/.+\.pdf$/),
      fileSize: expect.any(Number),
    });

    const chinese = await context.guest
      .get('/public/catalogs?locale=zh')
      .expect(200);
    expect(chinese.body).toContainEqual(
      expect.objectContaining({ title: 'Ахуйн бүтээгдэхүүн' }),
    );
  });

  it('нуусан каталог нийтэд харагдахгүй', async () => {
    await createCatalog('Нуусан', { isVisible: false });

    const response = await context.guest.get('/public/catalogs').expect(200);
    expect(
      response.body.map((catalog: { title: string }) => catalog.title),
    ).not.toContain('Нуусан');
  });

  it('зургийг каталогийн файл болгохыг хориглоно', async () => {
    const imageId = await uploadTestImage(context);

    await context.admin
      .post('/admin/catalogs')
      .send({
        fileId: imageId,
        translations: [{ locale: 'mn', title: 'Зураг' }],
      })
      .expect(400);
  });

  it('файл солиход хуучин PDF устна, каталог устгахад файл нь устна', async () => {
    const created = await createCatalog('Солих');
    const oldFileId = created.body.fileId;
    const newFileId = await uploadTestPdf(context);

    await context.admin
      .patch(`/admin/catalogs/${created.body.id}`)
      .send({ fileId: newFileId })
      .expect(200);
    await context.admin.get(`/admin/media/${oldFileId}/usages`).expect(404);

    await context.admin
      .delete(`/admin/catalogs/${created.body.id}`)
      .expect(204);
    await context.admin.get(`/admin/media/${newFileId}/usages`).expect(404);
  });

  it('ашиглагдаж буй PDF-ийг устгахыг хориглоно', async () => {
    const created = await createCatalog('Хамгаалалт');

    const deletion = await context.admin
      .delete(`/admin/media/${created.body.fileId}`)
      .expect(409);
    expect(deletion.body.usages).toEqual([
      expect.objectContaining({ type: 'catalog', title: 'Хамгаалалт' }),
    ]);
  });

  it('нэвтрээгүй хүн админ хэсэгт хандаж чадахгүй', async () => {
    await context.guest.get('/admin/catalogs').expect(401);
  });
});
