// Dữ liệu mẫu, cùng hình dạng với response của POST /api/underwriting/extract-evaluate:
// { success, message, data: { result: [ { fileName, pages, extraction, evaluation } ] } }
// Chép từ ảnh chụp Bruno/Notepad++ của người dùng, đã bỏ số định danh. Có thể chưa khớp từng chữ.

export const mockSuccess = {
  success: true,
  message: '',
  data: {
    result: [
      {
        fileName: 'Giấy khai sinh.pdf',
        pages: 1,
        extraction: {
          child: {
            fullName: { value: 'NGUYỄN QUANG HẢI', page: 1 },
            gender: { value: 'Nam', page: 1 },
            ethnicity: { value: 'Kinh', page: 1 },
            nationality: { value: 'Việt Nam', page: 1 },
            dateOfBirth: { value: '20/04/2023', page: 1 },
            dateOfBirthInWords: {
              value: 'Ngày hai mươi tháng bốn năm hai nghìn không trăm hai mươi ba',
              page: 1
            },
            placeOfBirth: { value: 'Bệnh viện Phụ sản Hà Nội, thành phố Hà Nội', page: 1 },
            hometown: { value: 'Xã Điềm He, Huyện Văn Quan, Tỉnh Lạng Sơn', page: 1 }
          },
          father: {
            fullName: { value: 'NGUYỄN VĂN ĐỊNH', page: 1 },
            ethnicity: { value: 'Nùng', page: 1 },
            nationality: { value: 'Việt Nam', page: 1 },
            dateOfBirth: { value: '26/06/1996', page: 1 },
            residence: { value: 'Phố Điềm He 1, Xã Điềm He, Huyện Văn Quan, Tỉnh Lạng Sơn', page: 1 }
          },
          mother: {
            fullName: { value: 'NGUYỄN THỊ HIỀN', page: 1 },
            ethnicity: { value: 'Kinh', page: 1 },
            nationality: { value: 'Việt Nam', page: 1 },
            dateOfBirth: { value: '24/03/1999', page: 1 },
            residence: {
              value:
                'Căn hộ chung cư số 1110, Tòa S1.03, TDP số 8, Phường Tây Mỗ, Quận Nam Từ Liêm, Thành phố Hà Nội',
              page: 1
            }
          },
          declarant: { fullName: { value: 'NGUYỄN THỊ HIỀN', page: 1 } },
          registrationDate: { value: '24/05/2023', page: 1 },
          registrationAuthority: {
            value: 'UBND Phường Tây Mỗ, quận Nam Từ Liêm, thành phố Hà Nội',
            page: 1
          },
          copyType: { value: null, page: null },
          quality: {
            score: 'Good',
            reason: 'Ảnh rõ nét, đầy đủ trang; các trường họ tên và ngày sinh đọc được rõ.'
          },
          warnings: ['STAMP_PRESENT', 'SIGNATURE_PRESENT']
        },
        evaluation: {
          formId: 'LIF170104',
          notes: [
            'EXTRACTION cung cấp dữ liệu Giấy khai sinh (LIF170104) nhưng không có JSON của HSYCBH (LIF230101), nên không thực hiện được các đối chiếu yêu cầu với HSYCBH.',
            'Không có dữ liệu tệp HSYCBH trong FILES được cung cấp; chỉ thấy 1 file PDF của Giấy khai sinh (1 trang).'
          ],
          checks: [
            {
              checkId: 'BIRTH_VS_HSYCBH',
              checklistRef: '1',
              status: 'InsufficientData',
              summary:
                'Giấy khai sinh của người được bảo hiểm NGUYỄN QUANG HẢI không thể đối chiếu với HSYCBH vì thiếu trích xuất HSYCBH (LIF230101), nên không xác định được người tương ứng trên đơn.',
              items: [],
              evidence: [{ source: 'LIF170104', path: 'child.fullName.value', page: 1 }],
              findings: []
            },
            {
              checkId: 'BIRTH_PARENT_RELATION',
              checklistRef: '1',
              status: 'InsufficientData',
              summary:
                'Không thể kiểm tra quan hệ cha/mẹ giữa bên mua bảo hiểm và người được bảo hiểm do thiếu HSYCBH.',
              items: [],
              evidence: [],
              findings: []
            },
            {
              checkId: 'DOC_QUALITY',
              checklistRef: '',
              status: 'NeedsReview',
              summary:
                'Chất lượng tài liệu nhìn chung tốt theo extraction, nhưng có cảnh báo hệ thống về việc không parse được text từ PDF; cần kiểm tra quy trình trích xuất/đọc file.',
              items: [],
              evidence: [],
              findings: [
                { label: 'LIF170104', text: 'warnings trong extraction: "No text could be parsed" từ file PDF (1 trang).', page: null }
              ]
            },
            {
              checkId: 'DOC_AUTHENTICITY',
              checklistRef: '',
              status: 'Pass',
              summary:
                'Không ghi nhận dấu hiệu chỉnh sửa rõ ràng trên ảnh Giấy khai sinh; có dấu mộc và chữ ký như thể hiện trong tài liệu.',
              items: [],
              evidence: [],
              findings: []
            }
          ]
        }
      },
      {
        fileName: 'CCCD.pdf',
        pages: 2,
        extraction: {
          gender: { value: 'Nữ', page: 1 },
          nationality: { value: 'Việt Nam', page: 1 },
          dateOfBirth: { value: '25/05/1994', page: 2 },
          dateOfIssue: { value: '04/02/2022', page: 2 },
          dateOfExpiry: { value: null, page: null },
          placeOfOrigin: { value: null, page: null },
          sidesDetected: ['back', 'front'],
          quality: {
            score: 'Medium',
            reason: 'Một số trường có độ tin cậy thấp (dưới 0,6): ngày hết hạn và quê quán không đọc được.'
          },
          warnings: []
        },
        evaluation: {
          formId: 'LIF170098',
          notes: [
            'Không có dữ liệu HSYCBH (REFERENCE.applicationDate) nên các kiểm tra đối chiếu chưa thực hiện được.'
          ],
          checks: [
            {
              checkId: 'CCCD_VS_HSYCBH',
              checklistRef: '1',
              status: 'InsufficientData',
              summary: 'Không có thông tin HSYCBH để đối chiếu họ tên và ngày sinh trên CCCD.',
              findings: []
            },
            {
              checkId: 'CCCD_EXPIRY',
              checklistRef: '2',
              status: 'NeedsReview',
              summary:
                'Không thể kiểm tra hiệu lực của CCCD vì thiếu ngày nộp đơn và không đọc được ngày hết hạn (dateOfExpiry = null).',
              findings: []
            },
            {
              checkId: 'DOC_QUALITY',
              checklistRef: '',
              status: 'NeedsReview',
              summary: 'Chất lượng Medium; có trường confidence dưới 0,6 theo JSON cung cấp.',
              findings: []
            },
            {
              checkId: 'DOC_AUTHENTICITY',
              checklistRef: '',
              status: 'Pass',
              summary: 'Không ghi nhận dấu hiệu chỉnh sửa; không có watermark COPY/SAMPLE trên ảnh.',
              findings: []
            }
          ]
        }
      }
    ]
  }
};

export const mockError = { success: false, message: 'Internal Server Error' };

// ---- Workflow: POST /workflows/{workflowId}/trigger?wait=true ----
// Hình dạng theo ảnh chụp Bruno: runStatus, outputJson, errorJson (chuỗi JSON).
const runBase = {
  workflowId: '01a1ee4c-22c3-7894-89c0-3abf54fadccd',
  workflowRevisionId: '01a25b4f-9a81-78f6-a7e2-4d13a57ac1fb',
  workflowRevisionNo: 16,
  inputSchemaVersion: '1.0'
};

// Trigger thành công, chưa kèm kết quả (kết quả lấy bằng Get result).
export const mockTriggerSuccess = {
  ...runBase,
  workflowRunId: '01a25b60-0c1d-7a3e-b2f4-5d6e7f8a9b0c',
  runStatus: 'Succeeded',
  outputJson: null,
  errorJson: null
};

// Trigger chạy xong nhưng thất bại (giống ảnh: Failed, LOOP_ITERATION_FAILED).
export const mockTriggerFailed = {
  ...runBase,
  workflowRunId: '01a25b50-f5a4-7295-a66c-acc43776015c',
  runStatus: 'Failed',
  outputJson: null,
  errorJson: JSON.stringify({ code: 'LOOP_ITERATION_FAILED', message: 'Loop iteration failed.' })
};

// Get result: cùng object run, outputJson là chuỗi JSON chứa kết quả extract-evaluate.
export const mockGetResult = (workflowRunId) => ({
  ...runBase,
  workflowRunId,
  runStatus: 'Succeeded',
  outputJson: JSON.stringify(mockSuccess),
  errorJson: null
});
