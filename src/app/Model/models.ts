export interface PODetails {
    sno:number
  PONOID: number
  PONo: string
  PODT: string
  SchemeCode: string
  ItemCode: string
  SupplierName: string
  SupplierId: number
  FileNo: string
  FileDT: string
}
export interface PaymentListDetails {
  //   sno:number
  // poId: number
  // tenderNo: string
  // poNo: string
  // supplier: string
  // poDate: string
  // itemName: string
  // poQty: number
  // supplyQty: number
  // receiptQty: number
  // fitUnfit: any
  // presentFile: string
  // fileNo: any
  // lastRDate: any
   PoId: number
  TenderNo: string
  PoNo: string
  Supplier: string
  PoDate: string
  ItemName: string
  POQty: number
  SupplyQty: number
  ReceiptQty: number
  FitUnfit: string
  PresentFile: string
  FileNo: string
  LastRDate: string
  FacilityAutName: string
  ItemCode: string
  POValue: number
  InstallationQty: number
  PoType: string
  FileDt: string
  PresentUserId: number
  ToUserId: number
  PenaltyPercent: number
  ReasonId: number
  ReasonName: string
  IsSolved: string
  SiteStatus: string
  RowNo: number
  ToDate: string
  EntDT: string
  Remarks: string
  ExtStatus: string
}
export interface HeaderPO {
  sno:number
    PoId: number
  PoDate: string
  YearOnly: string
  TenderId: number
  PoNo: string
  SupplierId: number
  TenderNo: string
  TenderDate: string
  Status: string
  Remarks: string
  ItemName: string
  itemcode: string
  FinancialYearId: number
  Year: string
  ApprovedBy: string
  OutwardNo: string
  Poq: number
  Dispatched: number
  ReceiptQty: number
  InsQty: number
  Percentage: number
  BasicRate: number
  ContractItemId: number
  WarrantyYear: number
  Make: string
  Model: string
  TrancheDays: number
  Nosco: number
}
export interface CRIDetailDTO {
    sno:number
  SlNo: number
  ItemDetailId: number
  UType: string
  ModelNo: string
  MakeNo: string
  RecievedDate: string
  InstallationDate: string
  WarentyFrom: string
  WarentyTo: string
  ReceiptItemId: number
  Status: string
  EqupitmentCode: string
  Make: string
  InstallationLocation: string
  TrainingSatisfactorily: string
  CgmscLogPrinted: string
  ManualProvided: string
  OpeningManualProvided: string
  CalibrationCertificateProv: string
  OrgWarrantyCardRec: string
  OtherStatutory: string
  WarrantyValidity: string
  WarrantyCertificateNo: string
  InticatedPoAreReceived: string
  ReceiptId: number
  IssueDetailId: number
  ReceivedQty: number
  WarrantyCardNo: string
  InstallationBy: string
  InstalationReportFile: string
  InstalationPhoto: string
  Challanfile: string
  WarrantyCardFile: string
  Ext: string
  Ext1: string
  ISmongo: string
  PoId: number
  LocationName: string
}
export interface ExtensionEHODTO {
    sno:number
  item_id: number
  PO_ID: number
  CODE: string
  ITEM_NAME: string
  OUTWARD_NO: string
  po_date: string
  PO_NO: string
  quantity: number
  no_of_consignee: number
  basic_rate: number
  percentage: number
  single_unit_price: number
  totalPOvalue: number
  tender_no: string
  status: string
  SD: string
  SubmissionStatus: string
  name: string
}


export interface  ExtensionListDTO
  {
      sno:number
     ExtensionId: number
     PoId: number
      Remark: string
      Days: number
      ExtendedDate: string
      PoEndDate: string
      Path: string
      LetterDate: string
      LetterNo: string
      SysGenApplyDate: string
      Status: string
      Penalty: string
  }
  export interface ItemWiseDetailDTO {
      sno:number
  financial_year_id: number
  item_code_as_per_tender: string
  po_id: number
  tender_no: string
  year: string
  outward_no: string
  po_no: string
  po_date: string
  directorate_id: number
  facility_aut_name: string
  item_name: string
  Supplier: string
  POQTY: number
  Supplyqty: any
  receiptQTY: any
  LastRDate: any
  insqty: any
  potype: string
  balanceToDispatch: number
  BalToReceipt: number
  BalToInstall: number
}

export interface ItemWiseFullDTO {
     sno:number
  po_id: number
  tender_no: string
  year: string
  outward_no: string
  po_no: string
  po_date: string
  directorate_id: number
  facility_aut_name: string
  item_code_as_per_tender: string
  item_name: string
  Supplier: string
  DBStart_Name_En: string
  location_name: string
  POQTY: number
  Supplyqty: number
  receiptQTY: number
  insqty: number
  potype: string
  balanceToDispatch: number
  BalToReceipt: number
  BalToInstall: number
}
export interface ItemDTO {
  item_id: number;
  item_name: string;
}
export interface IndentPOSummaryDirwiseDTO {
    sno:number
  IndentDT: string
  Indent_Letter_no: string
  po_no: string
  podate: string
  item_code_as_per_tender: string
  item_name: string
  eqtype: string
  Indent_Qty: number
  poqty: number
  no_of_consignee: number
  povalue: number
  indent_consolidation_id: number
  indent_year: string
  po_year: string
}

export interface DistrictWiseDetailDTO {
    sno:number
  potype: string
  tender_no: string
  po_no: string
  po_date: string
  supplier_name: string
  item_code_as_per_tender: string
  item_name: string
  DBStart_Name_En: string
  consignee_id: number
  location_name: string
  po_qty: number
  basicrate: number
  percentage: number
  totalprice: number
  Eqptype: string
  po_id: number
  supply_qty: number
  receiptQTY: number
  insqty: number
}
export interface IndentConsolidationReportDto {
    sno:number
  EquipmentCount: number
  IndentConsolidationId: number
  Description: string
  UserId: number
  DirectorateId: number
  FinancialYearId: number
  ProposedQty: number
  IndentConNo: string
  ConsolidatedDate: string
  FinalQty: number
  EStatus: string
  UploadStatus: string
  CreatedOn: string
}
export interface ContractItem {
  sno: number;
  contractItemId: number;
  itemId: number;

  itemCode: string;
  itemName: string;

  make: string;
  model: string;

  supplierName: string;
  tenderNo: string;

  contractDate: string;
  contractEndDate: string;

  basicRate: number;
  gst: number;
  singleUnitPrice: number;

  cmc1: number;
  cmc2: number;
  cmc3: number;
  cmc4: number;
  cmc5: number;

  tenderId: number;
  hasSpecification?: boolean;
}
export interface TenderSupplierDataDTO {
     sno:number
  ItemId: number
  ItemCode: string
  ItemName: string
  SupplierName: string
  TenderNo: string
  TenderDate: string
  TenderQuantity: number
  BasicRate: number
  GST: number
  AcceptedBasicRate: number
  AcceptedDate: string
  TenderId: number
  SupplierId: number
}
export interface ContractGridDetailDTO {
     sno:number
  AwardOfContractId: number
  ContractItemId: number
  ItemId: number
  ItemCodeE: string
  ItemNameE: string
  BasicRate: number
  Percentage: number
  SingleUnitPrice: number
  Model: string
  ContractDate: string
  ContractDuration: string
  ContractEndDate: string
  SupplierName: string
  TenderNo: string
  TenderId: number
  ContractNewEndDate: string
  Remark: string
}
export interface PoExtensionReportDto {
     sno:number
 SupplierId: number
  SupplierName: string
  ItemId: number
  PoId: number
  Code: string
  ItemName: string
  OutwardNo: string
  PoDate: string
  PoNo: string
  Quantity: number
  NoOfConsignee: number
  BasicRate: number
  Percentage: number
  SingleUnitPrice: number
  TotalPoValue: number
  TenderNo: string
  Status: string
  Sd: string
  SubmissionStatus: string
  TrancheDays: number
  PoEndDate: string
  LetterId: string
  ExtensionId: number
  Remark: string
  Days: number
  ExtendedDate: string
  LastPoEndDate: string
  Path: string
  LetterDate: string
  LetterNo: string
  SysGenApplyDate: string
  LetterStatus: string
}
export interface IndentConsolidationDTO {
     sno:number
  IndentConsolidationId: number
  IndentConNo: string
  IndentDate: string
  ItemCount: number
  Status: string
  FacilityAutName: string
  Description: string
  Path: string
  UserType: string
  Designation: string
  UserId: number
  UserName: string
}
export interface ComplaintDTO {
   sno:number
  ComplaintId: number
  ComplaintNo: string
  ComplaintDate: string
  ItemId: number
  ComplaintDetails: string
  LocationId: number
  SupplierId: number
  ComplaintTroubleId: number
  NotFunctionDate: string
  ItemName: string
  LocationName: string
  ItemCode: string
  UserId: number
  SerialNo: string
  SupplierName: string
  Email: string
  MobileNo: string
  Path: string
  Ext: string
  ExtensionId: number
}
export interface FacilityReportDTO {
   sno:number
  FacilityAutId: number
  FacilityAutName: string
  POtype: string
  NosPO: number
  NosItem: number
  TotalPOValueCr: number
  PValue: number
}

export interface PODetailsReportDTO {
   sno:number
  FacilityAutId: number
  FacilityAutName: string
  PONO: string
  POtype: string
  CODE: string
  ITEM_NAME: string
  PODate: string
  SupplierName: string
  TenderNo: string
  Quantity: number
  PValue: number
  PDate: string
  Percentage: number
  BasicRate: number
}
export interface PaymentPOWiseDTO {
     sno:number
  PoNo: string
  PoDate: string
  OutwardNo: string
  SupplierName: string
  SanctionDate: string
  GrossAmt: number
  TotalDed: number
  TotalAddition: number
  ChequeAmt: number
  AidNo: string
  ChequeDate: string
  BudgetName: string
  BudgetId: number
  SanctionId: number
  PStatus: string
  SupplierId: number
  Potype: string
  PoId: number
  PaymentId: number
  TypeP: string
  AidDate: string
  AdminCharges: number
  ActChequeAmt: number
  AccountNo: string
}
export interface ChequePaymentSummaryDTO {
     sno:number

  Name: string
  SupplierId: number
  CountNOs: number
  ChequeAmt: number
  AdminC: number
  AidNo: string
  ChequeDT: string
  PaidOn: string
  PaymentId: number
  BudgetName: string
  BudgetId: number
  TotalCheque: number
  MobileNo: string
  LenMob: number
  EmailId: string
  Potype: any
}
export interface IndentItemSummaryDTO {
     sno:number
  Code: string
  ItemName: string
  Quantity: number
  BasicRate: number
  Percentage: number
  SingleUnitPrice: number
  TotalPOValue: number
}
export interface IndentDetailsDTO {
   sno:number
  LocationId: number
  LocationName: string
  DP_DistrictID: number
  UserId: number
  UserName: string
  UserType: string
  Designation: string
  Code: string
  ItemName: string
  OutwardNo: string
  PoDate: string
  Quantity: number
  BasicRate: number
  Percentage: number
  SingleUnitPrice: number
  TotalPOValue: number
  SupplierName: string
  MobileNo: string
  TenderNo: string
  TenderDate: string
  Status: string
  Remarks: string
  ItemId: number
  FinancialYearId: number
  Year: string
  TenderId: number
  PoNo: string
  SupplierId: number
  DirectorateId: number
  IndentFundId: number
  PoId: number
}
export interface TenderDto {
   sno:number
  TenderId: number
  TenderNo: string
  TenderDate: string
  TenderDescription: string
  TotalItems: number
  Found: number
  NotFound: number
  PriceEntry: number
  Accept: number
  Reject: number
  Status: string
  Flag: string
  FinancialYearId: number
  WarrantyYear: number
  ImportDays: number
  DomesticDays: number
  CoverA: string
  CoverB: string
  CoverDemo: string
  CoverC: string
  CsId: number
}

export interface POReceiptDTO {
   sno:number
  PoId: number
  TenderNo: string
  Year: string
  OutwardNo: string
  po_no: string
  Pono: string
  PoDate: string
  FacilityAutName: string
  EQPTyp: string
  item_code_as_per_tender: any
  ItemName: string
  Supplier: string
  POQty: number
  SupplyQty: number
  ReceiptQty: number
  LastRDate: string
  InsQty: number
  PoType: string
  CancellationDays: number
  DaysTakenToSupply: number
  LastSupplyDate: string
  Todays: number
}
export interface TenderAllItemStatusDTO {
   sno:number
  TenderId: number
  TenderNo: string
  ItemCodeAsPerTender: string
  ItemName: string
  TenderDate: string
  EndDate: string
  FinalStatus: string
  ItemId: number
  CsId: number
}
export interface MassupplierDTO {
  sno:number
  SupplierId: number
  IsContractor: any
  Name: string
  EmailId: string
  PhNo: string
  Address: string
  SupplierCode: string
  ModuleCode: string
  MobileNo: any
  GSTNo: any
  Type: any
  Class: any
  IsRegister: any
  ServiceEngineerName: string
  ServiceEngineerNumber: string
  TinNo: string
}

export interface SupplierResponseDTO {
  SupplierId: number
  SupplierName: string
  ContactPersonName: string
  ContactPersonNumber: string
  MobileNo: any
  Email: string
  GSTNo: any
  PhnNo: string
  TinNo: string
  Address: string
}

export interface EquipmentItemDTO {
   sno:number
  ContractItemId: any
  ItemName: string
  ItemId: number
  ItemCodeAsPerTender: string
  EstimatedCost: number
  AMC: string
  PM: string
  PmMonth: string
  RCValid: string
  BasicRate: any
  Percentage: any
  TenderNo: string
  Category: string
  CategoryId: number
}
export interface UnmappedItemDTO {
  sno:number
  ItemCodeAsPerTender: string
  ItemName: string
  ItemId: number
  Pid: any
  PItemName: any
}
export interface TenderLinkedItemDto {
  sno:number
   SlNo:number
    ItemId: number
    TenderItemId: number
    TenderId: number
    ItemName: string
    ItemCodeAsPerTender: string
    ItemCode: string
    EmdAmount: number
    TenderQuantity: number
    CategoryName: string
    ItemDesc: string
}
export interface IndentConsolidationDetailDto {
  sno:number
  ItemId: number
  ItemCodeAsPerTender: string
  RcEndDate: string
  ItemDesc: string
  ItemName: string
  FileName: string
  UploadDocId: any
  UploadFolderName: string
  SingleUnitPrice: number
  EstimatedCost: number
  ContractItemId: number
  IndentConsItemsId: any
  IndentConsolidationId: any
  ProposedQty: number
  OtherFundName: string
  FinalQtyI: number
  FinalQty: number
  IndentFundId: any
  IndentMonthId: any
  IndentFundName: string
  IndentMonth: string
  Status: string
}
export interface distcDetailsGrid {
  sno:number
  LocationId: number
  LocationName: string
  DpDistrictId: number
  IndentQuantity: string
  IndentItemId: any
  FacilityTypeId: number
}
export interface HodConversationDTO {
    detailRow: any;
  sno: number;
  SCHEMEID: number;
  SCHEMENAME: string;
  FACILITYTYPECODE: string;
  LetterNo: number;
  LetterDate: string;
  Remarks: string;
  SendDate: string;
  EntryDate: string;
  FileName: string;
  FilePath: string;
  Convid: number;
}
export interface TenderSupplierParticipationDto {
  [x: string]: any
  sno:number
   SlNo:number
    SchStatusDid: number
    // TenderItemId: number
    TenderId: number
    SupplierName: string
    Emd: number
    ReqEMDAMt: number
    SubmittedEMDAMT: number
    TpAmount: number
    EmdDocType: string
    DTypeName: string
    EmdPath: string
    EmdFileName: string
    TpFileName: string
    TpPath: string
    EmdDocNo: string
    SupplierId: number
    Remark: string
    PItems: number
    IsEligibleB: string
    IsCovTechEli: string,
    IsCOVFinEli: string,
    CovATechRemarksBefore_OBClM: string,
    CovAFINRemarksBefore_OBClM: string,
    Csid: number,
    ItemId:number,
    TenderItemId:number,
    ItemName:string,
    ItemCodeAsPerTender:string,
    ItemCode:string,
    TenderQuantity:number
}
export interface TenderSupplierParticipationDtos {
  [x: string]: any
  sno:number
   SlNo:number
    SchStatusDid: number
    // TenderItemId: number
    TenderId: number
    SupplierName: string
    Emd: number
    ReqEMDAMt: number
    SubmittedEMDAMT: number
    TpAmount: number
    EmdDocType: string
    DTypeName: string
    EmdPath: string
    EmdFileName: string
    TpFileName: string
    TpPath: string
    EmdDocNo: string
    SupplierId: number
    Remark: string
    PItems: number
    IsEligibleB: string
    IsCovTechEli: string,
    IsCOVFinEli: string,
    CovATechRemarksBefore_OBClM: string,
    CovAFINRemarksBefore_OBClM: string,
    Csid: number,
    ItemId:number,
    TenderItemId:number,
    ItemName:string,
    ItemCodeAsPerTender:string,
    ItemCode:string,
    TenderQuantity:number


}
export interface GetTenderItemsDTO {
  sno:number
   SlNo:number
    TenderId: number
    FinancialYearId: number
    ItemId: number
    ItemCodeAsPerTender: string
    ItemName: string


}
export interface ParticipationItemDTO {
  sno:number
   SlNo:number
    SchemeId: number
    EmdAmount: number
    ItemId: number
    ItemCode: string
    ItemName: string

    // SlNo": 0,
    // "SchemeId": 680,
    // "ItemCode": "GeMCTSCAN64SLICEGPM",
    // "ItemName": "CT SCAN (64 SLICE) MACHINE",
    // "EmdAmount": 800000,
    // "ItemId": 3646
}
export interface HodReplyDTO {
  sno: number;
  CONRID: number;
  CONVID: number;
  RecvDate: number;
  LetterNo: number;
  LetterDT: string;
  Remarks: string;
  FileName: string;
  FilePath: string;
  EntryBy: string;
  EntryDate: string;
}

export interface RDLCRport {
  TenderNo: string
  LiveDT: string
  TLast: string
  NoSitems: number
  FinalStatus: string
  NosItemsA: string
  AItemsSupplier: string
  CoverA: string
  COVALastDays: any
  NositemsDA: string
  AdaItemsSupplier: string
  ObjClaimLastDate: string
  ObjCStartDT: string
  COVBDT: string
  COVCDT: string
  NoofPriceFound: number
  NosAccepted: number
  NosRejected: number
  DaysTakenFromLiveDT: number
  COVAToObjStartDays: any
  OBJDays: any
  ClaimEndToBDays: any
  CovBToCovCDays: any
  Csid: number
  TenderId: number
  DaysClosed: number
  Show: number
  NosRC: number
}

export interface SupplierGridDto {
  sno: number;
  SupplierId: number
  SupplierCode: string
  SupplierName: string
  CountryName: string
  IsActive: string
  Deletable: string
  Address1: string
  Address2: string
  Address3: string
  City: string
  Zip: string
  ContactPerson: string
  Phone: string
  Fax: string
  Email: string
}
export interface GetDashboardGrid {
  sno: number;
  PoId: number;
  TenderNo: string;
  PoNo: string;
  Supplier: string;
  PoDate: string;
  FacilityAutName: string;
  ItemCodeAsPerTender: string;
  ItemName: string;
  POQty: number;
  POValue: number;
  SupplyQty: number;
  InsQty: number;
  ReceiptQty: number;
  LastRDate: string;
  PoType: string;
  FileNo: string;
  FileDt: string;
  PresentFile: string;
  PresentUserId: number;
  ToUserId: number;
  PenaltyPercent: number;
  ReasonId: number;
  ReasonName: string;
  IsSolved: string;
  SiteStatus: string;
  RowNo: number;
  ToBePaid: number;
  ToDate: string;
  EntDT: string;
  Conditond: string; // Isko 'FitUnfit' column me show karenge
  FinalRate: number;
  ToPaidValue: number;
  FinRemarks: string; // Isko 'Remarks' column me show karenge
  FacilityAutId: number;
}

export interface PerformanceGridItem {
  sno: number;
  PoId: number;
  Pono: string;
  PoDate: string;
  POQTY: number;
  InstQTY: number;
  LastInstDT1: string;
  Name: string;
  TenderNo: string;
  PRequired: string;
  PStatus: string;
  SupplierId: number;
  Potype: string;
  ReleaseType: string;
  ReleaseValue: number;
  ItemCode: string;
  ItemName: string;
  CStatus: string;
  LimitDT: string;
  PresentFile: string;
  FileNo: string;
  Filedt: string;
  DownloadPerf: string;
  TenderId: number;
  RowColor: string;
  CanRelease: boolean;
}

export interface TenderLeavy {
  TenderId: number;
  TenderNo: string;
  TenderDate: string;
  ReleaseType: string;
  Performacereq: string;
  ReleaseValue: number;
  PerformanceEntryDt: string;
}

export interface PerformanceHeader {
  PoId: number;
  PoDate: string;
  TenderId: number;
  PoNo: string;
  NoOfConsignee: number;
  POQTY: number;
  DispatchQty: number;
  ReceiptQty: number;
  InsQTY: number;
  ItemCode: string;
  ItemName: string;
  Make: string;
  Model: string;
  Percentage: number;
  BasicRate: number;
  ReleaseType: string;
  ReleaseValue: number;
}

export interface ConsigneeInstallation {
  SlNo: number;
  LocationName: string;
  ConsigneeId: number;
  POQTY: number;
  Dis: number;
  ReceiptQTY: number;
  Insqty: number;
  InstallationDate: string;
}

export interface SendToUser {
  UserId: number;
  UserName: string;
}

export interface Performace20ConsigneeHeader {
  PoId: number;
  PoDate: string;
  PoNo: string;
  ItemCode: string;
  ItemName: string;
  Percentage: number;
  BasicRate: number;
  NoOfConsignee: number;
  Model: string;
  Make: string;
  POQTY: number;
  DispatchQty: number;
  ReceiptQty: number;
  InsQTY: number;
  ReleaseDur: string;
  ReleaseType: string;
}

export interface Performace20ConsigneeGridItem {
  sno: number;
  location_name: string;
  po_qty: number;
  dispatched_qty: number;
  received_qty: number;
  installed_qty: number;
  installation_date: string;
}

export interface FinReleaseGridItem {
  sno: number;
  po_id: number;
  fund: string;
  supplier_name: string;
  nasti_no: string;
  po_no: string;
  installed_qty: number;
  last_installed_date: string;
  cheque_dt: string;
  withheld_amt: number;
  recovered_amount: number;
  to_be_released_amt: number;
  remarks: string;
  paid_from: string;
  paid_to: string;
  performance_required: string;
  tender_no: string;
  complaint_status: string;
  isEligible: boolean;
}

export interface ForwardUser {
  userId: number;
  userName: string;
}

export interface Payment20ChequePrepItem {
  sno: number;
  payment_id: number;
  payment_no: string;
  po_no: string;
  fund: string;
  no_of_supplier: number;
  no_of_pos: number;
  to_be_released_amt: number;
  withheld_recovered_amt: number;
  status: string;
  cgmsc_account_no: string;
  cheque_no: string;
  cheque_dt: string;
  paid_on: string;
}

export interface DistrictDto {
  DP_DistrictID: number;
  DBStart_Name_En: string;
}

export interface FacilityTypeDto {
  FacilityTypeId: number;
  FacilityTypeName: string;
}

export interface DHSFacilityGridDto {
  FacilityTypeId: number;
  Authority: number;
  LocationId: number;
  LocationName: string;
  District: string;
  UserId: number;
  EmailId: string;
  StoreNo: string;
  StoreName: string;
}

export interface NodleMasterGridDto {
  DistrictName: string;
  LocationId: number;
  LocationName: string;
  FacilityTypeName: string;
  UserEmail: string;
  StoreOfficerMob: string;
  EmailID: string;
  UserId: number;
  NodleId: number;
  NodleName: string;
  NodleDesignation: string;
  NodleMobile: string;
  NodleEmail: string;
}

export interface EqpCategoryDto {
  Eqpcatid: number;
  Eqpcatname: string;
}

export interface ItemMasterOptionDto {
  Id: number;
  Name: string;
}

export interface ItemMasterGridDto {
  ItemId: number;
  ItemCode: string;
  ItemName: string;
  ItemType: string;
  Rate: number | null;
  HasSpecification: boolean;
}

export interface ItemMasterAddRequest {
  ItemCode: string;
  ItemName: string;
  CategoryId: number;
  Price: number | null;
  PreventivePeriod: number | null;
  Warranty: string;
  AMC: string;
  PrevMaint: string;
  Installation: string;
}

export interface ItemSpecGridDto {
  ItemId: number;
  ItemCodeAsPerTender: string;
  ItemName: string;
  Eqpcatname: string;
  HasFile: boolean;
  FileName: string;
}

export interface MedicalCollegeUserDto {
  UserId: number;
  UserName: string;
}

export interface MedFacilityGridDto {
  FacilityTypeId: number;
  Authority: number;
  LocationId: number;
  LocationName: string;
  District: string;
  UserId: number;
  EmailId: string;
  StoreNo: string;
  StoreName: string;
}

export interface SupplierDetailDto {
  SupplierId: number;
  Name: string;
  ServiceEngineerName: string;
  ServiceEngineerNumber: string;
  MobileNo: string;
  EmailId: string;
  GSTNo: string;
  PhNo: string;
  TinNo: string;
  Address: string;
}

export interface StoreHomeDto {
  UserName: string;
  Address: string;
  Address2: string;
  HODName: string;
  HODNo: string;
  EmailID: string;
  LoginEmail: string;
  StoreOfficer: string;
  StoreOfficerMob: string;
  StoreLandline: string;
}

export interface IndentPoTenderStatusDTO {
  user_id?: number;
  user_name?: string;
  year?: string;
  consolidated_date?: string;
  indent_con_no?: string;
  description?: string;
  item_code_as_per_tender?: string;
  item_name?: string;
  facility_aut_code?: string;
  location_name?: string;
  indentQTY?: number;
  POYear?: string;
  po_date?: string;
  po_no?: string;
  POQTY?: number;
  POValueWithTax?: number;
  BalancePO?: number;
  facility_id?: number;
  supplier_name?: string;
  tender_no?: string;
  basic_rate?: number;
  percentage?: number;
  facility_aut_id?: number;
  item_id?: number;
  dispatchQTY?: number;
  installedQTY?: number;
}

export interface IndentPoTenderStatusSummaryDTO {
  Indent_Year?: string;
  indent_consolidation_id?: number;
  user_id?: number;
  facility_aut_id?: number;
  user_name?: string;
  year?: string;
  description?: string;
  consolidated_date?: string;
  totalIndentitems?: number;
  indentqty?: number;
  poqty?: number;
  BalancePO?: number;
}

export interface IndentPoTenderStatusDrillDownDTO {
  user_id?: number;
  user_name?: string;
  year?: string;
  consolidated_date?: string;
  indent_con_no?: string;
  description?: string;
  item_code_as_per_tender?: string;
  item_name?: string;
  facility_aut_code?: string;
  location_name?: string;
  indentQTY?: number;
  POYear?: string;
  po_date?: string;
  po_no?: string;
  POQTY?: number;
  POValueWithTax?: number;
  BalancePO?: number;
  facility_id?: number;
  supplier_name?: string;
  basic_rate?: number;
  percentage?: number;
  facility_aut_id?: number;
  item_id?: number;
  dispatchQTY?: number;
  installedQTY?: number;
  remarks?: string;
  contract_end_date?: string;
  tenderDT?: string;
  tender_no_drill?: string;
  finalstatus?: string;
}

export interface IndentPoTenderSummaryDTO {
  user_name?: string;
  user_id?: number;
  noscountItem?: number;
  NoofEqIndent?: number;
  NoofEqPO?: number;
  NoofEqBal?: number;
  netvalue?: number;
  grossvalue?: number;
  NoEQLivInTender?: number;
}

export interface IndentPoTenderSummaryDrillDownDTO {
  item_id?: number;
  user_id?: number;
  user_name?: string;
  year?: string;
  item_code_as_per_tender?: string;
  item_name?: string;
  nosdistinctnoscount?: number;
  indentQTY?: number;
  POQTY?: number;
  BalancePO?: number;
  basic_rate?: number;
  netvalue?: number;
  grossvalue?: number;
  tenderstatus?: string;
}

export interface TenderLiveStatusDTO {
  nos_of_tender?: number;
  cover_status?: string;
  items?: number;
}

export interface TenderLiveStatusDrillDownDTO {
  tender_no?: string;
  tender_date?: string;
  tender_description?: string;
  cover_status?: string;
  item_code?: string;
  item_name?: string;
}

export interface BalanceStatusDTO {
  po_id?: number;
  tender_no?: string;
  year?: string;
  outward_no?: string;
  po_no?: string;
  po_date?: string;
  directorate?: string;
  authority?: string;
  item_code?: string;
  item_name?: string;
  supplier?: string;
  po_qty?: number;
  supply_qty?: number;
  receipt_qty?: number;
  install_qty?: number;
  po_type?: string;
  balance_qty?: number;
  district?: string;
  location?: string;
  remarks?: string;
}

export interface OpeningStockSummaryDTO {
  user_id?: number;
  user_name?: string;
  nos?: number;
}

export interface OpeningStockDrillDownDTO {
  item_id?: number;
  item_name?: string;
  item_code?: string;
  make_no?: string;
  model?: string;
  make?: string;
  location_name?: string;
}

export interface POSummaryDetailDTO {
  sno?: number;
  PoNo?: string;
  PoDate?: string;
  LocationName?: string;
  Quantity?: number;
  BasicRate?: number;
  Percentage?: number;
  SingleUnitPrice?: number;
  TotalPOValue?: number;
  SupplierName?: string;
  TenderNo?: string;
  OutwardNo?: string;
}

export interface POSummaryPOWiseDetailDTO {
  sno?: number;
  PoNo?: string;
  PoDate?: string;
  ItemName?: string;
  Quantity?: number;
  BasicRate?: number;
  Percentage?: number;
  TotalPOValue?: number;
  SupplierName?: string;
  TenderNo?: string;
}

export interface POSummaryReagentDetailDTO {
  sno?: number;
  ItemName?: string;
  LocationName?: string;
  PoDate?: string;
  Quantity?: number;
  BasicRate?: number;
  Percentage?: number;
  SingleUnitPrice?: number;
  TotalPOValue?: number;
  SupplierName?: string;
  TenderNo?: string;
  PoNo?: string;
}

export interface PaymentsCPReportDTO {
  sno?: number;
  supplier?: string;
  no_of_pos?: number;
  supplier_cheque_amount?: number;
  admin_charges?: number;
  total_cheque_amount?: number;
  cheque_no?: string;
  budget?: string;
  cheque_date?: string;
  bank_letter_date?: string;
}

export interface POReceiptSummaryDTO {
  sno?: number;
  tender_no?: string;
  po_no?: string;
  po_date?: string;
  item_code?: string;
  item_name?: string;
  supplier_name?: string;
  po_qty?: number;
  supply_qty?: number;
  receipt_qty?: number;
  install_qty?: number;
  cancellation_days?: number;
  received_date?: string;
  days_taken_to_receive?: number;
  last_date_to_receive?: string;
}

export interface FinancialYearDTO {
  financial_year_id?: number;
  year?: string;
}

export interface DirectorateDTO {
  facility_aut_id?: number;
  facility_aut_name?: string;
}