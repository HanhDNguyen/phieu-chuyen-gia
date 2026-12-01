export const INSTRUMENT_ID = 'nhom-163-shopee-expert-v1';
export const TITLE = 'PHIẾU XIN Ý KIẾN CHUYÊN GIA';
export const SUBTITLE = 'Đánh giá thang đo nhận thức về quyền và lợi ích hợp pháp của người làm tiếp thị liên kết Shopee';
export const RESEARCH_TEAM = 'Nhóm nghiên cứu số 163 - Khoa Luật - ĐH Mở Hà Nội';

const agreement = '1 = Hoàn toàn không đồng ý | 2 = Không đồng ý | 3 = Trung lập | 4 = Đồng ý | 5 = Hoàn toàn đồng ý';
const agreementPrompt = 'Với chương trình Shopee Affiliate, anh/chị đồng ý ở mức độ nào với từng phát biểu dưới đây?';
const selfAssessmentPrompt = 'Anh/chị đồng ý ở mức nào với từng phát biểu về mức độ hiểu của mình dưới đây để phản ánh mức độ anh/chị tự thấy mình hiểu đến đâu.';

const groups = [
  {
    id: 'TT', title: 'Khả năng tiếp cận thông tin', prompt: agreementPrompt, scale: agreement,
    items: [
      ['TT1', 'Tôi dễ dàng tìm được thông tin chính thức về điều kiện hưởng hoa hồng của Shopee Affiliate.'],
      ['TT2', 'Tôi dễ dàng tìm được thông báo chính thức khi các điều khoản của chương trình thay đổi.'],
      ['TT3', 'Tôi dễ dàng tìm được hướng dẫn chính thức về cách liên hệ với bộ phận hỗ trợ của chương trình.'],
      ['TT4', 'Tôi dễ dàng tìm được nguồn thông tin pháp luật chính thức liên quan đến việc làm tiếp thị liên kết.'],
    ],
  },
  {
    id: 'KN', title: 'Kinh nghiệm tiếp thị liên kết',
    prompt: 'Trong 6 tháng gần đây, anh/chị đã làm hoặc gặp những việc dưới đây ở mức độ nào?',
    scale: '1 = Không bao giờ | 2 = Hiếm khi | 3 = Thỉnh thoảng | 4 = Thường xuyên | 5 = Rất thường xuyên',
    items: [
      ['KN1', 'Tôi chia sẻ đường dẫn tiếp thị liên kết Shopee cho người khác.'],
      ['KN2', 'Tôi tự tạo nội dung (bài viết, ảnh hoặc video) để giới thiệu sản phẩm trên Shopee.'],
      ['KN3', 'Tôi nhận được khoản thanh toán hoa hồng từ sản phẩm.'],
      ['KN4', 'Tôi đã có liên hệ với bộ phận hỗ trợ của chương trình để tìm hiểu về vấn đề quyền lợi.'],
    ],
  },
  {
    id: 'QT', title: 'Sự quan tâm đến quyền lợi', prompt: agreementPrompt, scale: agreement,
    items: [
      ['QT1', 'Tôi quan tâm đến các điều khoản có thể ảnh hưởng đến quyền lợi của mình.'],
      ['QT2', 'Tôi quan tâm đến những thay đổi trong chính sách hoa hồng liên quan đến mình.'],
      ['QT3', 'Tôi quan tâm đến việc bảo vệ quyền lợi khi phát sinh tranh chấp với các chủ thể khác (Shopee, người bán, người mua,...)'],
      ['QT4', 'Tôi quan tâm đến việc dữ liệu cá nhân của mình được sử dụng như thế nào trong chương trình.'],
      ['QT5', 'Tôi gặp khó khăn trong việc tìm thông tin chính thức về điều kiện hưởng hoa hồng của Shopee Affiliate.'],
    ],
  },
  {
    id: 'HH', title: 'Tự nhận định – Hoa hồng và thanh toán', prompt: selfAssessmentPrompt, scale: agreement,
    items: [
      ['HH1', 'Tôi hiểu các điều kiện để một khoản hoa hồng được xác nhận.'],
      ['HH2', 'Tôi hiểu thời hạn thanh toán hoa hồng theo chương trình.'],
      ['HH3', 'Tôi hiểu rằng các trường hợp hoa hồng có thể được điều chỉnh.'],
      ['HH4', 'Tôi hiểu cách tính hoa hồng theo các điều khoản của chương trình.'],
    ],
  },
  {
    id: 'HD', title: 'Tự nhận định – Quan hệ hợp đồng', prompt: selfAssessmentPrompt, scale: agreement,
    items: [
      ['HD1', 'Tôi hiểu rằng việc tiếp tục sử dụng nền tảng đồng nghĩa với việc mặc nhiên chấp nhận các điều khoản sửa đổi, bổ sung của chương trình.'],
      ['HD2', 'Tôi hiểu các điều kiện chấm dứt hợp tác.'],
      ['HD3', 'Tôi hiểu các điều khoản áp dụng đối với mình khi đồng ý tham gia chương trình.'],
      ['HD4', 'Tôi hiểu rằng các điều kiện của chương trình có thể tạm thời đình chỉ quyền truy cập vào tài khoản tiếp thị liên kết của tôi.'],
      ['HD5', 'Tôi không quan tâm đến những thay đổi trong chính sách hoa hồng liên quan đến mình.'],
    ],
  },
  {
    id: 'ND', title: 'Tự nhận định – Nội dung và dữ liệu cá nhân', prompt: selfAssessmentPrompt, scale: agreement,
    items: [
      ['ND1', 'Tôi hiểu phạm vi mà đối tác được phép sử dụng lại nội dung do tôi tạo ra.'],
      ['ND2', 'Tôi hiểu các điều kiện để bên khác sử dụng hình ảnh của tôi cho mục đích tiếp thị liên kết.'],
      ['ND3', 'Tôi hiểu mục đích sử dụng dữ liệu cá nhân do tôi cung cấp.'],
      ['ND4', 'Tôi hiểu các quyền của mình liên quan đến dữ liệu cá nhân trong chương trình.'],
      ['ND5', 'Tôi chưa nắm rõ cách tính hoa hồng theo các điều khoản của chương trình.'],
    ],
  },
  {
    id: 'QB', title: 'Tự nhận định – Thông tin phục vụ quảng bá sản phẩm', prompt: selfAssessmentPrompt, scale: agreement,
    items: [
      ['QB1', 'Tôi hiểu những thông tin sản phẩm mà mình có thể yêu cầu từ nền tảng hỗ trợ Shopee và người bán.'],
      ['QB2', 'Tôi hiểu các giới hạn của quyền yêu cầu thông tin trong vai trò của mình.'],
      ['QB3', 'Tôi hiểu cách đề nghị làm rõ thông tin sản phẩm khi các nguồn cung cấp không thống nhất.'],
      ['QB4', 'Tôi hiểu cách nhận thông tin cập nhật về sản phẩm từ các chủ thể khác (Shopee, người bán, người mua,...) theo thỏa thuận.'],
    ],
  },
  {
    id: 'GQ', title: 'Tự nhận định – Giải quyết vướng mắc và tranh chấp', prompt: selfAssessmentPrompt, scale: agreement,
    items: [
      ['GQ1', 'Tôi hiểu những vấn đề về quyền lợi mà mình có thể đề nghị chương trình xem xét lại.'],
      ['GQ2', 'Tôi hiểu quy trình gửi yêu cầu xử lý và giải đáp các vướng mắc trong các quá trình thực hiện.'],
      ['GQ3', 'Tôi hiểu các phương thức giải quyết tranh chấp có thể áp dụng cho mình.'],
      ['GQ4', 'Tôi hiểu cách theo dõi tiến độ xử lý yêu cầu của mình thông qua kênh hỗ trợ của chương trình.'],
    ],
  },
];

let order = 0;
export const SECTIONS = groups.map((group, index) => ({
  ...group,
  number: index + 1,
  items: group.items.map(([code, text]) => ({ code, text, number: ++order, sectionId: group.id })),
}));
export const ITEMS = SECTIONS.flatMap(section => section.items);
export const TOTAL_ITEMS = ITEMS.length;
export const isScore = value => Number.isInteger(value) && value >= 1 && value <= 5;
export const isComplete = answer => isScore(answer?.content) && isScore(answer?.wording);
export const countCompleted = (answers, items = ITEMS) => items.filter(item => isComplete(answers[item.code])).length;
