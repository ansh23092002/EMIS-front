import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { environment } from '../../environments/environment';

const ROUTE_MAP: Record<string, string> = {
  // --- 1. Master Module ---
  '/master/storehome.aspx': '/masters/store-home',
  '/master/facility_home.aspx': '/masters/store-home',
  '/master/consigeeinformation.aspx': '/masters/consignee-information',
  '/master/reportspecification.aspx': '/masters/report-specification',
  '/master/cmeeelsuggestion.aspx': '/masters/cme-eel-suggestion',
  '/master/dhsaddfacility.aspx': '/masters/dhs-add-facility',
  '/master/dhsfacilityuserslocations.aspx': '/masters/dhs-facility-users-locations',
  '/master/healthfacilitydetails.aspx': '/masters/health-facility-details',
  '/master/itemspecification.aspx': '/masters/item-specification',
  '/master/masfacilityuserslocations.aspx': '/masters/mas-facility-users-locations',
  '/master/mastersupplieradd.aspx': '/masters/master-supplier-add',
  '/master/particularsupplieradd.aspx': '/masters/particular-supplier-add',
  '/master/suppliergstentry1.aspx': '/masters/supplier-gst-entry',

  // --- 2. Stock Module ---
  '/stock/facstockcoviditemsmc.aspx': '/stock/covid-stock-report',
  '/stock/existingcoviditemsdme.aspx': '/stock/opening-stock-entry',
  '/stock/newcoviditemdme.aspx': '/stock/new-opening-stock-entry',
  '/stock/facstockcmho.aspx': '/stock/covid-stock-report',
  '/stock/facprogress4cat.aspx': '/stock/progress-category',
  '/stock/facilityequipmentreceipt.aspx': '/stock/facility-receipts',
  '/stock/nodleinformationnew.aspx': '/stock/nodal-information',
  '/stock/progressdetail.aspx': '/stock/nodal-progress',
  '/stock/progressdetaildme.aspx': '/stock/nodal-progress',

  // --- 3. Orders & Transactions Module ---
  '/order/podashboarddmefac.aspx': '/orders/purchase-order-dashboard',
  '/order/facilitypo_supply_editdme.aspx': '/orders/purchase-order-receipts',
  '/order/masfileno.aspx': '/orders/mas-file-no',
  '/order/reportpoeligible.aspx': '/reports/eligible-report',
  '/order/porealloaction.aspx': '/orders/po-reallocation',
  '/order/emspoammendment.aspx': '/orders/po-amendment',
  '/order/payment20per.aspx': '/orders/withheld-release',
  '/order/paymentletter.aspx': '/payment-letter',
  '/order/poreceiptentry.aspx': '/orders/po-receipt-entry',
  '/order/facilitypo_supply_receiptdme.aspx': '/orders/po-receipt-entry',
  '/order/poinstallationreport.aspx': '/orders/po-installation-report',
  '/order/facility_installationreportdme.aspx': '/orders/po-installation-report',
  '/order/poprint.aspx': '/orders/po-print',
  '/order/rdlcporeportdme.aspx': '/orders/po-print',
  '/orders/po-supply.aspx': '/orders/po-supply',
  '/orders/po-supply-sd-detail.aspx': '/orders/po-supply-sd-detail',
  '/orders/po-supply-apply-extension.aspx': '/orders/po-supply-apply-extension',
  '/transaction/po-supply-dispatch.aspx': '/transaction/po-supply-dispatch',
  '/transaction/po-supply-dispatch-edit.aspx': '/transaction/po-supply-dispatch-edit',
  '/transaction/po-supply-dispatch-entry.aspx': '/transaction/po-supply-dispatch-entry',
  '/transaction/po-supply-dispatch-report.aspx': '/transaction/po-supply-dispatch-report',
  '/transaction/po-supply-receipt.aspx': '/transaction/po-supply-receipt',
  '/transaction/po-supply-receipt-entry.aspx': '/transaction/po-supply-receipt-entry',
  '/transaction/po-supply-installation-report.aspx': '/transaction/po-supply-installation-report',
  '/transaction/po-supply-installation-print.aspx': '/transaction/po-supply-installation-print',
  '/transaction/po-supply-po-print.aspx': '/transaction/po-supply-po-print',

  // --- 4. Contracts Module ---
  '/contract/rcextend.aspx': '/RCExtend',
  '/contract/rcextendadmin.aspx': '/RCExtend',
  // '/contract/rcdetailreport.aspx': '/contracts/rc-detail-report',
  '/contract/rcdetailreport.aspx': '/RCDetailReport',
  '/contract/rcdetailreportforsupplier.aspx': '/contracts/rc-detail-report-supplier',
  '/contract/acceptedreoprtsupplier.aspx': '/contracts/accepted-report-supplier',
  '/contracts/rc-detail-report-supplier.aspx': '/contracts/rc-detail-report-supplier',
  '/contracts/accepted-report-supplier.aspx': '/contracts/accepted-report-supplier',

  // --- 5. Indents Module ---
  '/indent/dmefacheads.aspx': '/indents/budget-heads',
  '/indent/consolidatedindentdme_mc.aspx': '/indents/annual-indent',
  '/indent/dmefacaddindent.aspx': '/indents/annual-indent-items',
  '/indent/dmefacindentreport.aspx': '/indents/annual-indent-report',
  '/indent/consolidatedindentpocell.aspx': '/ConsolidatedIndentPOCell',
  '/indent/consolidatedindentdhspo.aspx': '/ConsolidatedIndentDHSPO',
  '/indent/indentwiseitemremarks.aspx': '/IndentWiseItemRemarks',
  '/indent/indenteditdhspo.aspx': '/IndentEditDHSPO',
  '/indent/dhsindentaddbulkconsigneepo.aspx': '/DHSindentAddBulkConsigneePO',
  '/indent/consolidatedindentcgmsc.aspx': '/ConsolidatedIndentCGMSC',
  '/indent/indentfromfacilities.aspx': '/indents/from-facilities',
  '/indent/indentrcpotenderstatus.aspx': '/IndentRCPOTenderStatus',

  // --- 6. Reports Module ---
  '/reports/cmcdetail.aspx': '/reports/cmc-detail',
  '/reports/mainequipmentmappedreport.aspx': '/reports/main-equipment-mapped',
  '/reports/reportpoeligible.aspx': '/reports/eligible-report',
  '/reports/indentpotenderstatus.aspx': '/reports/indent-po-tender-status',
  '/reports/indentpotenderstatussummary.aspx': '/reports/indent-po-tender-status-summary',
  '/reports/indentpotendersummary.aspx': '/reports/indent-po-tender-summary',
  '/reports/paymentreport.aspx': '/reports/payment-report',
  '/reports/sanctionsrdlc.aspx': '/reports/sanctions-rdlc',
  '/reports/balancestatussupplier.aspx': '/reports/balance-status-supplier',
  '/reports/posummary.aspx': '/reports/po-summary',
  '/reports/approveindentcmereport.aspx': '/reports/ApproveIndentCMEReport',

  // --- 7. Complain Module ---
  '/complain/facilitycomplainstore.aspx': '/complain/facility-store',
  '/complain/complaintstatus.aspx': '/complain/complaint-status',
  '/complain/complaintstatusfacility.aspx': '/complain/complaint-status-facility',
  '/complain/complaincmho.aspx': '/complain/complain-cmho',
  '/complain/receiptcomplainsupplier.aspx': '/complain/receipt-complain-supplier',

  // --- 8. BME & Tender Cell Module ---
  '/bme/masttersupplierdash.aspx': '/MasterSupplierDash',
  '/bme/itemsbme.aspx': '/ItemsBME',
  '/bme/mapitemseithtype.aspx': '/masters/map-items',
  '/bme/mapitemswithtypeupdate.aspx': '/masters/map-items-update',
  '/bme/mapitemswithmainitemtyperepo.aspx': '/masters/map-items-report',
  '/bme/emsrcdashbord.aspx': '/contracts/dashboard',
  '/bme/emsnewrc.aspx': '/contracts/new-rc',
  '/bme/planatenderd.aspx': '/tender/plan',
  '/bme/tenderstatusupdate.aspx': '/tender/evaluation',
  '/bme/addrtenderitems.aspx': '/tender/claim-object',
  '/bme/tendercovera.aspx': '/TenderCoverA',
  '/bme/tendercoveraobclaim.aspx': '/TenderCoverAObClaim',
  '/bme/tenderitemspricegem.aspx': '/TenderItemsPriceGEM',
  '/bme/tenderdetailspriceentrygem.aspx': '/TenderDetailsPriceEntryGEM',
  '/bme/tendercoveraitems.aspx': '/TenderCoverAitems',
  '/bme/coveraitemsreports.aspx': '/reports/cover-a-items-reports',

  // --- 9. PO Cell Module ---
  '/pocell/masfacilityusers.aspx': '/MasFacilityUsers',
  '/pocell/programmaster.aspx': '/ProgramMaster',
  '/pocell/emspodashboard.aspx': '/EMSPODashboard',
  '/pocell/emsnewpo.aspx': '/EMSNEWPO',
  '/pocell/rcextend.aspx': '/RCExtend',
  '/pocell/appliedpoextension.aspx': '/AppliedPoExtension',
  '/pocell/consolidatedindentdhspo.aspx': '/ConsolidatedIndentDHSPO',
  '/pocell/indentwiseitemremarks.aspx': '/IndentWiseItemRemarks',
  '/pocell/indenteditdhspo.aspx': '/IndentEditDHSPO',
  '/pocell/dhsindentaddbulkconsigneepo.aspx': '/DHSindentAddBulkConsigneePO',
  '/pocell/termsconditions.aspx': '/Termsconditions',
  '/pocell/rdlctendersummary.aspx': '/RDLCTenderSummary',

  // --- 10. GM Finance Module ---
  '/gmfinance/editreceivedandinstallationdate.aspx': '/EditReceivedAndInstallationDate',
  '/gmfinance/suppliers.aspx': '/masters/supplier',
  '/gmfinance/supplierbankaccounts.aspx': '/SupplierBankAccounts',
  '/gmfinance/suppliergstentry.aspx': '/SupplierGSTentry',
  '/gmfinance/cgmscbankaccounts.aspx': '/CgmscBankAccounts',
  '/gmfinance/newfundmaster.aspx': '/NewFundMaster',
  '/gmfinance/fundmap.aspx': '/FundMap',
  '/gmfinance/budgententry.aspx': '/BudgentEntry',

  '/gmfinance/budgetdetailsprovisional.aspx': '/BudgetDetailsProvisional',
  '/gmfinance/filemrcdashboardfinfile.aspx': '/FileMRCDashboardFINFile',
  '/gmfinance/sanction.aspx': '/Sanction',
  '/gmfinance/popaidreport.aspx': '/reports/po-paid-report',
  '/gmfinance/chequewisepaymentreport.aspx': '/finance/cheque-wise-payment',
  '/reports/chequewisepaymentreport.aspx': '/finance/cheque-wise-payment',
  '/payment/chequewisepaymentreport.aspx': '/finance/cheque-wise-payment',
  '/gmfinance/facilityauthpovaluepocell.aspx': '/finance/year-wise-po-abstract',
  '/gmfinance/fpopaidreport.aspx': '/finance/po-wise-payment',

  // --- 10b. Payment Module (Direct Mappings) ---
  '/payment/payment20per.aspx': '/orders/withheld-release',
  '/payment/paymentletter.aspx': '/payment-letter',
  '/payment/sanctionsrdlc.aspx': '/reports/sanctions-rdlc',
  '/payment/paymentscpreport.aspx': '/finance/cheque-wise-payment',
  '/payment/paymentscpreportigm.aspx': '/reports/payments-cpreport-igm',
  '/payment/paymentscpreport20per.aspx': '/reports/payments-cpreport20per',
  '/payment/sanction.aspx': '/Sanction',
  '/payment/sanctions.aspx': '/finance/pending-sanctions',
  '/payment/editreceivedandinstallationdate.aspx': '/EditReceivedAndInstallationDate',
  '/payment/installationdetailsfinctrl.aspx': '/InstallationDetailsFINCTRL',
  '/payment/installationdetailsfin.aspx': '/PendingInstallDrillDown',
  '/payment/podetailsrdlcfin.aspx': '/PODetailsRDLC',
  '/payment/payment20chequeprep.aspx': '/performance/payment20-cheque-prep',
  '/payment/payment20cheequprep.aspx': '/performance/payment20-cheque-prep',
  '/gmfinance/payment20chequeprep.aspx': '/performance/payment20-cheque-prep',
  '/reports/payment20chequeprep.aspx': '/performance/payment20-cheque-prep',

  // --- 11. Performance Module ---
  '/performance/performancecertificate.aspx': '/PerformanceCertificate',
  '/performance/performace20consignee.aspx': '/performance/performace20-consignee',
  '/performance/performancecertificatefin.aspx': '/performance/performance-certificate-fin',
  '/performance/emisperf20rdlc.aspx': '/performance/emis-perf20-rdlc',
  '/performance/payment20chequeprep.aspx': '/performance/payment20-cheque-prep',
  '/performance/sanctionnotesheet.aspx': '/performance/sanction-notesheet',

  // --- 12. File Movement Module ---
  '/filemovement/generationfilenonasti.aspx': '/GenerationFileNonasti',
  '/filemovement/filemrcdashbord.aspx': '/FileMRCDashbord',
  '/filemovement/filemrcdashboardfin.aspx': '/FileMRCDashboardFIN',
  '/filemovement/filemrcdashboardgm.aspx': '/FileMRCDashboardGM',
  '/filemovement/filemrcdashboardigm.aspx': '/FileMRCDashboardIGM',
  '/filemovement/filemrcdashboardfinfile.aspx': '/FileMRCDashboardFINFile',
  '/filemovement/emdfileapproval.aspx': '/EMDFileApprovalBankletter',
  '/filemovement/logoverifiedho.aspx': '/LogoVerifiedHO',
  '/filemovement/sitenotreadydocupload.aspx': '/SiteNotReadyDocUpload',
  '/filemovement/invoicesbyso.aspx': '/InvoicesBySO',
  '/filemovement/poreportnew.aspx': '/PoReportNew',

  // --- 13. IT Module ---
  '/it/addsubmenu.aspx': '/IT/add-sub-menu',
  '/it/addroleinscreen.aspx': '/IT/add-role-in-screen',
  '/it/deletemenu.aspx': '/IT/delete-menu',

  // --- 14. Additional EMD & Refund Routes ---
  '/emdrefund/sdreleasefinance.aspx': '/emd-refund/sd-release-finance',
  '/emdrefund/emdrefundreport.aspx': '/reports/emd-refund-report',

  // --- 15. Additional Stock & Equipment Routes ---
  '/stock/equipmenttagging.aspx': '/reports/equipment-tag',

  // --- 16. Additional Report Variants ---
  '/reports/equipmenttagreport.aspx': '/reports/equipment-tag',
  '/reports/invoicedetail.aspx': '/InvoiceDetail',
  '/reports/invoicedetails.aspx': '/InvoiceDetail',
  '/reports/invoicesbyso.aspx': '/InvoicesBySO',
  '/reports/ewaybillreport.aspx': '/InvoicesBySO',
  '/reports/tdsdatareport.aspx': '/TDSdataReport',
  '/gmfinance/invoicedetail.aspx': '/InvoiceDetail',
  '/gmfinance/tdsdatareport.aspx': '/TDSdataReport',
  '/reports/indent_reportpocell.aspx': '/indents/annual-indent-report',
  '/indent/indent_reportpocell.aspx': '/indents/annual-indent-report',
  '/order/emspodashboardfin.aspx': '/EMSPODashboard',
  '/reports/indent_rc_po_tender_status.aspx': '/IndentRCPOTenderStatus',
  '/reports/facilityauthpovalue_pocell.aspx': '/reports/year-wise-po-abstract',

  // --- 17. Additional PO Cell & Order Variants ---
  '/pocell/applyforextensionho.aspx': '/AppliedPoExtension',
  '/pocell/emspodashboardfin.aspx': '/EMSPODashboard',
  '/order/facilitypo_receipt1.aspx': '/orders/po-receipt-entry',
  '/order/facilitypo_receiptdme.aspx': '/orders/po-receipt-entry',
  '/order/facility_installationreport.aspx': '/orders/po-installation-report',
  '/order/facilitypo_supply_receiptho.aspx': '/orders/po-receipt-entry',
  '/order/facilitypo_supply_edit.aspx': '/orders/purchase-order-receipts',
  '/order/podashboardfacility.aspx': '/orders/purchase-order-dashboard',
  '/order/sddetailsupplier.aspx': '/orders/po-supply-sd-detail',
  '/order/sddetailsupplierforbme.aspx': '/orders/po-supply-sd-detail',
  '/order/supplierdispatchpendingcons_ho.aspx': '/orders/supplier-dispatch-pending-cons-ho',
  '/order/supplierdispatchpendinginsta_ho.aspx': '/orders/supplier-dispatch-pending-insta-ho',
  '/order/supplierdispatchpending_ho.aspx': '/orders/supplier-dispatch-pending-ho',
  '/order/po_supplyho.aspx': '/POSupplyHO',
  '/order/po_supply_details.aspx': '/transaction/po-supply-dispatch-entry',

  // --- 18. Additional Audit Mappings ---
  '/master/emddeposite.aspx': '/emd-refund/emd-deposit',
  '/master/mapitemwithtype_update.aspx': '/masters/map-items-update',
  '/master/mainequipmentmappedreport.aspx': '/reports/main-equipment-mapped',
  '/master/suppliergstentry.aspx': '/masters/supplier-gst-entry',
  '/stock/facstockcoviditems.aspx': '/stock/covid-stock-report',
  '/stock/existingcoviditems.aspx': '/stock/opening-stock-entry',
  '/stock/newcoviditemd.aspx': '/stock/new-opening-stock-entry',
  '/stock/nodelcredential.aspx': '/masters/health-facility-details',
  '/funds/newfundmaster.aspx': '/NewFundMaster',
  '/funds/budgetdetailsprovisional.aspx': '/BudgetDetailsProvisional',
  '/funds/fundmap.aspx': '/FundMap',
  '/funds/budgententry.aspx': '/BudgentEntry',

//   // lomesh
//   '/funds/openingbalance.aspx':'/OpeningBalance',
//   '/funds/mainfundhead.aspx': '/MainFundHead',
      

  '/funds/openingbalance.aspx': '/OpeningBalance',
  '/fund/openingbalance.aspx': '/OpeningBalance',
  '/openingbalance.aspx': '/OpeningBalance',
  '/openingbalance': '/OpeningBalance',
  // Legacy/DB link "Reports/OpeningBalanceRport.aspx" → read-only report (Funds menu keeps /OpeningBalance entry page).
  '/reports/openingbalancerport.aspx': '/OpeningBalanceReport',
  '/reports/openingbalancerport': '/OpeningBalanceReport',
  '/openingbalancerport.aspx': '/OpeningBalanceReport',
  '/openingbalancerport': '/OpeningBalanceReport',
  '/openingbalancereport': '/OpeningBalanceReport',
  '/funds/mainfundhead.aspx': '/MainFundHead',
  '/fund/mainfundhead.aspx': '/MainFundHead',
  '/mainfundhead.aspx': '/MainFundHead',
  '/mainfundhead': '/MainFundHead',
  '/emdrefund/emdrefundtenderwise.aspx': '/reports/emd-refund-report',
  // '/reports/openingbalancerport.aspx' → mapped above with the other Opening Balance links (duplicate key removed).
  '/reports/emddepositereport.aspx': '/emd-refund/emd-deposit',
  '/reports/tenderwise_podetails.aspx': '/orders/purchase-order-dashboard',
  '/reports/paymentscpreport20per.aspx': '/reports/payments-cpreport20per',
  '/reports/posummarydrilldwnqtyreagent.aspx': '/reports/po-summary-drilldown-qty-reagent',
  '/reports/indentpotenderstatussummarydrldwnitems.aspx': '/reports/indent-po-tender-status-drilldown',
  '/reports/posummaryconsigneeho.aspx': '/reports/po-summary-consignee-ho', 
  '/reports/tenderstatusitemwise.aspx': '/tender/evaluation',
  '/reports/rdlc_dhspending.aspx': '/reports/rdlc-dhs-pending',
  // Reports/TenderStatus.aspx is the year/status report, not the per-tender update form at /tender/evaluation.
  '/reports/tenderstatus.aspx': '/reports/tender-status',
  '/reports/complainreportbme.aspx': '/reports/complain-report-bme',
  '/reports/indentposummarydirwise.aspx': '/reports/indent-po-summary-dirwise',
  '/reports/balancestatusdhs.aspx': '/reports/balance-status-dhs',
  '/reports/facstockcoviditemsbme.aspx': '/stock/covid-stock-report',
  '/reports/reportindentpodetails.aspx': '/reports/eligible-report',
  '/reports/emdrefundreport.aspx': '/reports/emd-refund-report',
  '/reports/dispatchdetail.aspx': '/reports/dispatch-detail',
  '/reports/openingstocksummarydrilldwnstock.aspx': '/reports/opening-stock-drilldown',
  '/reports/posummarydirectorate.aspx': '/reports/po-summary-directorate',
  '/reports/paymentscpreportigm.aspx': '/reports/payments-cpreport-igm',
  '/reports/paymentscpreport.aspx': '/finance/cheque-wise-payment',
  '/reports/payment.aspx': '/reports/payment-report',
  '/gmfinance/payment.aspx': '/reports/payment-report',
  '/gmfinance/paymentreport.aspx': '/reports/payment-report',
  '/reports/balancesupplierwise.aspx': '/reports/balance-supplierwise',
  '/reports/balancestatuspocell.aspx': '/reports/balance-status-pocell',
  '/reports/popaidreport.aspx': '/reports/po-paid-report',
  '/reports/fpopaidreport.aspx': '/finance/po-wise-payment',
  '/reports/eel_suggestionreport.aspx': '/masters/cme-eel-suggestion',
  '/reports/pendingposupwise.aspx': '/reports/pending-po-supplier-wise',
  '/reports/porecdsummary.aspx': '/reports/po-receipt-summary',
  '/reports/indentpotendersummarydrldwnitems.aspx': '/reports/indent-po-tender-summary-drilldown',
  '/reports/itemwisedetail_poqty.aspx': '/reports/item-wise-detail-poqty',
  '/reports/cmhoposummary.aspx': '/reports/cmho-po-summary',
  '/reports/pendinginstalldrilldownpocell.aspx': '/reports/pending-install-drilldown-pocell',
  '/reports/popaidreportigm.aspx': '/reports/po-paid-report',
  '/reports/tenderlivestatus.aspx': '/tender/evaluation',
  '/reports/openingstocksummary.aspx': '/reports/opening-stock-summary',
  '/reports/cmhoposummarydrilldwnqty.aspx': '/reports/cmho-po-summary-drilldown',
  '/reports/poreportgmf.aspx': '/POReportGMF',
  '/reports/pendinginstalldrilldowndhs.aspx': '/reports/pending-install-drilldown-dhs',
  '/reports/tenderlivestatusdrilldown.aspx': '/tender/evaluation',
  '/reports/itemwisedetail_poqty_pocell.aspx': '/reports/item-wise-detail-poqty-pocell',
  '/reports/posummarydirectoratedrilldwnqty.aspx': '/reports/po-summary-directorate-drilldown',
  '/reports/itemwisedetail_pocell.aspx': '/reports/item-wise-detail-poqty-pocell',
  '/reports/posummarydrilldwnqty.aspx': '/reports/po-summary-drilldown-qty',
  '/reports/itemwisedetail.aspx': '/reports/item-wise-detail-poqty',
  '/reports/unpaidpos.aspx': '/UnpaidPOS',
  '/reports/receiptpendingcmho1.aspx': '/reports/receipt-pending-cmho',
  '/reports/districtwisepodetail.aspx': '/reports/district-wise-po-detail',
  '/reports/posummarydrilldwnqtypowise.aspx': '/reports/po-summary-drilldown-qty-powise',

  // --- 19. Final Audit Folder Variants ---
  '/pocell/emsnewrc.aspx': '/contracts/new-rc',
  '/pocell/applied_po_extension.aspx': '/AppliedPoExtension',
  '/pocell/incompletereceiptinstallation.aspx': '/orders/incomplete-receipt-installation',
  '/pocell/emspoammendment.aspx': '/orders/po-amendment',
  '/pocell/emsrcdashboard.aspx': '/contracts/dashboard',
  '/pocell/sddetailsupplierforbme.aspx': '/orders/po-supply-sd-detail',
  '/pocell/po_supplyho.aspx': '/POSupplyHO',
  '/pocell/rdlcporeport.aspx': '/orders/po-print',
  '/pocell/incompletedispatch.aspx': '/orders/incomplete-dispatch',
  '/order/incompletedispatch.aspx': '/orders/incomplete-dispatch',
  '/order/incompletereceiptinstallation.aspx': '/orders/incomplete-receipt-installation',
  '/pocell/porealloaction.aspx': '/orders/po-reallocation',
  '/master/mastersupplierdash.aspx': '/MasterSupplierDash',
  '/master/programmaster.aspx': '/ProgramMaster',
  '/master/cgmscbankaccounts.aspx': '/CgmscBankAccounts',
  '/master/mapitemwithtype.aspx': '/masters/map-items',
  '/master/suppliers.aspx': '/masters/supplier',
  '/master/supplierbankaccounts.aspx': '/SupplierBankAccounts',
  '/master/itemsbme.aspx': '/ItemsBME',
  '/master/masfacilityusers.aspx': '/MasFacilityUsers',
  '/master/report_specification.aspx': '/masters/report-specification',
  '/filemovement/installationdetailsfinctrl.aspx': '/InstallationDetailsFINCTRL',
  '/filemovement/sitenotreadydoc_upload.aspx': '/SiteNotReadyDocUpload',
  '/filemovement/filemrcdashboardigmmovaudit.aspx': '/FileMRCDashboardIGMMovAudit',
  '/filemovement/emdfileapprovalbankletter.aspx': '/EMDFileApprovalBankletter',
  '/filemovement/filemrcdashboardfinfile_ver1.aspx': '/FileMRCDashboardFINFile_Ver1',
  '/filemovement/filemrcdashboardigmmov.aspx': '/FileMRCDashboardIGMMov',
  '/filemovement/masfileno.aspx': '/orders/mas-file-no',
  '/filemovement/podetailsrdlc.aspx': '/PODetailsRDLC',
  '/filemovement/filemrcdashboardigmmovbme.aspx': '/FileMRCDashboardIGMMovBME',
  '/filemovement/filemrcdashboardgmnew.aspx': '/FileMRCDashboardGMNew',
  '/filemovement/installationdetailsgmt.aspx': '/InstallationDetailsGMT',
  '/filemovement/emdfileapprovalbme.aspx': '/EMDFileApprovalBME',
  '/filemovement/pendinginstalldrilldown.aspx': '/PendingInstallDrillDown',
  '/filemovement/emdfileapprovalgmf.aspx': '/EMDFileApprovalGMF',
  '/filemovement/emdfileapprovalgmfsanction.aspx': '/EMDFileApprovalGMFsanction',
  '/filemovement/installationdetailsbme.aspx': '/InstallationDetailsBME',
  '/filemovement/emdfileapprovalgmt.aspx': '/EMDFileApprovalGMT',
  '/filemovement/filemrcdashboarddm.aspx': '/FileMRCDashboardFINFile',
  '/payment/payments.aspx': '/reports/payment-report',
  '/payment/chequenotesheetrdlc.aspx': '/performance/sanction-notesheet',
  '/payment/payment.aspx': '/reports/payment-report',
  '/payment/paymentscp.aspx': '/reports/payments-cpreport',
  '/payment/psanctions.aspx': '/finance/pending-sanctions-site-not-ready',
  '/payment/logoverifiedfin.aspx': '/LogoVerifiedHO',
  '/payment/psanction.aspx': '/Sanction',
  '/performance/sanctionnotsheet.aspx': '/performance/sanction-notesheet',
  '/performance/performace20_consignee.aspx': '/performance/performace20-consignee',
  '/performance/emisperf20_rdlc.aspx': '/performance/emis-perf20-rdlc',
  '/performance/payment20cheequprep.aspx': '/performance/payment20-cheque-prep',
  '/performace20_consignee.aspx': '/performance/performace20-consignee',

  // --- 20. Tender & Remaining Module Variants ---
  '/tender/terms_conditions.aspx': '/Termsconditions',
  '/tender/addtendercon.aspx': '/AddTenderCon',
  '/tender/tendercoveraobclaim.aspx': '/TenderCoverAObClaim',
  '/tender/tender_details_12.aspx': '/tender/plan',
  '/tender/tenderstatusremark.aspx': '/TenderStatusRemark',
  '/tender/coveraitemsreports.aspx': '/reports/cover-a-items-reports',
  '/tender/tender_details_not_found.aspx': '/tender/plan',
  '/tender/tender_details_itemsexcel.aspx': '/TenderCoverAitems',
  '/tender/tenderstatus.aspx': '/tender/evaluation',
  '/tender/tender_details_priceentrygem.aspx': '/TenderDetailsPriceEntryGEM',
  '/tender/cova.aspx': '/TenderCoverA',
  '/tender/tendercoverbshortlisting.aspx': '/tender/evaluation',
  '/tender/tender_details_items.aspx': '/TenderCoverAitems',
  '/tender/tendercovera.aspx': '/TenderCoverA',
  '/tender/tender_details_priceentry.aspx': '/TenderDetailsPriceEntry',
  '/tender/addexcel.aspx': '/AddExcel',
  '/tender/tender_details_1.aspx': '/tender/plan',
  '/tender/tendercoveraobclaimafterb.aspx': '/TenderCoverAObClaimAfterB',
  '/tender/covaitemsentry.aspx': '/CovAItemsEntry',
  '/tender/tendercoveraobclaimafter.aspx': '/TenderCoverAObClaimAfter',
  '/tender/tendercoveraitems.aspx': '/TenderCoverAitems',
  '/tender/tenderitemspricegem.aspx': '/TenderItemsPriceGEM',
  '/tender/addleavy.aspx': '/AddLeavy',
  '/tender/tender_details_priceentryonly.aspx': '/TenderDetailsPriceEntry',
  '/tender/rdlctendersummary.aspx': '/RDLCTenderSummary',
  '/tender/tenderitemspricear.aspx': '/TenderItemsPriceAR',

  '/contract/emsnewrc.aspx': '/contracts/new-rc',
  '/contract/applied_po_extension.aspx': '/AppliedPoExtension',
  '/contract/rcdetailreportcmho.aspx': '/contracts/rc-detail-report',
  '/contract/emsrcdashboard.aspx': '/contracts/dashboard',
  '/contract/rcdetailreportfacility.aspx': '/contracts/rc-detail-report',
  '/contract/acceptedreport.aspx': '/AcceptedReort',
  '/contract/emsrcdashboardfin.aspx': '/contracts/dashboard',

  '/complain/complainreportbme.aspx': '/reports/complain-report-bme',
  '/complain/facilitycomplain.aspx': '/complain/facility-store',
  '/complain/complaintstatusfacilityedit.aspx': '/complain/complaint-status-facility',
  '/complain/complaintstatusedit.aspx': '/complain/complaint-status',
  '/complain/complainreportdhs.aspx': '/reports/complain-report-bme',

  '/transaction/facility_installationreportsup.aspx': '/transaction/po-supply-installation-report',
  '/transaction/po_supply_edit.aspx': '/transaction/po-supply-dispatch-edit',
  '/transaction/facilitypo_receipt1_sup.aspx': '/transaction/po-supply-receipt-entry',
  '/transaction/po_supplydispatch.aspx': '/transaction/po-supply-dispatch',
  '/transaction/facilitypo_supply_receiptsup_underconstruction.aspx': '/transaction/po-supply-receipt',
  '/transaction/po_supply_details.aspx': '/transaction/po-supply-dispatch-entry',
  '/transaction/po_supply_details_reagent.aspx': '/transaction/po-supply-dispatch-entry',
  '/transaction/rptdispatchdetails.aspx': '/transaction/po-supply-dispatch-report',
  '/transaction/facilitypo_supply_receiptsup.aspx': '/transaction/po-supply-receipt',

  '/it/masfacilityusers.aspx': '/MasFacilityUsers',
  '/filemovement/installationdetailsdeo.aspx': '/InstallationDetailsDEO',
  '/filemovement/installationdetailsdeonew.aspx': '/InstallationDetailsDEONew',

  // --- 21. Health Facility & CMHO Indent / Order Mappings ---
  '/indent/cmhofacindentapproval.aspx': '/indents/annual-indent-report',
  '/indent/consolidatedindent.aspx': '/indents/annual-indent',
  '/indent/consolidatedindentdhsfac.aspx': '/indents/annual-indent',
  '/indent/consolidatedindentdhs_po.aspx': '/ConsolidatedIndentDHSPO',
  // Director (DME HO) view of indents from DME institutes — not the MC's own Annual Indent page.
  '/indent/consolidatedindentdme_app.aspx': '/ConsolidatedIndentDMEApp',
  '/indent/dhsfacaddindent.aspx': '/indents/annual-indent-items',
  '/indent/dhsindent_addbulkconsigneepo.aspx': '/DHSindentAddBulkConsigneePO',
  '/indent/dmefacapprove.aspx': '/indents/annual-indent',
  '/indent/indent_reportdhs.aspx': '/indents/annual-indent-report',
  '/indent/indent_reportdhs_facwise.aspx': '/indents/annual-indent-report',
  '/indent/indent_reportdme_mcwise.aspx': '/indents/annual-indent-report',
  '/indent/indent_reportpocellremarks.aspx': '/indents/annual-indent-report',
  '/indent/indent_wise_item_remarks.aspx': '/IndentWiseItemRemarks',
  '/indent/indent_editdhs_po.aspx': '/IndentEditDHSPO',
  '/indent/indent_editpocell.aspx': '/IndentEditDHSPO',
  '/indent/indent_fromfacilities1.aspx': '/indents/from-facilities',
  '/indent/rdldmeaireport.aspx': '/indents/annual-indent-report',
  '/order/facilitypo_receipt1_baklog.aspx': '/orders/po-receipt-entry',
  '/order/facility_installationreportbaklog.aspx': '/orders/po-installation-report',
  '/order/instalationreport.aspx': '/transaction/po-supply-installation-print',
  '/order/po_supextapproval.aspx': '/orders/po-extension-requests',
  '/order/accofficer_po_supply_edit.aspx': '/orders/purchase-order-receipts',
  '/order/emspodashboardimprovement.aspx': '/orders/purchase-order-dashboard',
  '/order/applyforextension.aspx': '/orders/po-supply-apply-extension',
  '/eelsubmission.aspx': '/masters/cme-eel-suggestion',
  '/facility_home.aspx': '/masters/store-home',
  '/storehome.aspx': '/masters/store-home',
  '/cmho.aspx': '/home',
  '/home.aspx': '/home',
  '/default.aspx': '/home',
  '/changepasswordforcefully.aspx': '/change-password',
  '/forcechangepwd.aspx': '/change-password',
  '/master/updated report_specification.aspx': '/masters/report-specification',
  '/master/associateeqpreagent.aspx.aspx': '/masters/map-items',
  '/master/associateeqpreagent.aspx': '/masters/map-items',
  '/master/masfacilityauth.aspx': '/masters/mas-facility-users-locations',
  '/order/emspodashboard.aspx': '/EMSPODashboard',
  // '/order/emspodashboard.aspx': '/orders/purchase-order-dashboard',
  '/order/po_supply.aspx': '/orders/po-supply',
  '/reports/popaidreport_pocell.aspx': '/reports/po-wise-payment',
};

/**
 * Pages that exist under both Masters and Reports. The DB menu can store the same legacy link
 * under both parents, so pick the Angular route by the parent menu instead of by the link alone.
 */
const PARENT_MENU_ROUTES: { masters: string; reports: string }[] = [
  // Masters → upload; Reports → view/download only (route data readOnly).
  { masters: '/masters/report-specification', reports: '/reports/eel-specification' },
];

/** Strips legacy suffixes from DB menu text, e.g. "Received Funds(Actual/Anticipatory)" → "Received Funds". */
function cleanMenuLabel(label: string): string {
  return (label || '').replace(/\s*\(\s*Actual\s*\/\s*Anticipatory\s*\)/gi, '').trim();
}

function routeForParentMenu(route: string, parentLabel: string): string {
  const parent = (parentLabel || '').trim().toLowerCase();
  const isReports = parent.startsWith('report');
  const isMasters = parent.startsWith('master');
  if (!isReports && !isMasters) return route;
  const path = route.split(/[?#]/)[0].toLowerCase();
  const pair = PARENT_MENU_ROUTES.find(
    (p) => p.masters.toLowerCase() === path || p.reports.toLowerCase() === path,
  );
  if (!pair) return route;
  return isReports ? pair.reports : pair.masters;
}

function mapLegacyRoute(route: string): string {
  // debugger
  if (!route) return '';
  const raw = route.trim();

  // Separate path from query string & hash
  const pathOnly = raw.split('?')[0].split('#')[0].trim();

  // Normalize: strip leading tildes and slashes (e.g. "~/Reports/CMCdetail.aspx" -> "Reports/CMCdetail.aspx")
  const norm = pathOnly.replace(/^[~/]+/, '');
  const normLower = norm.toLowerCase();
  const normNoAspx = normLower.replace(/\.aspx$/i, '');
  const parts = normNoAspx.split('/');
  const pageName = parts[parts.length - 1];

  const candidates = [
    '/' + normLower,
    '/' + normNoAspx,
    '/' + pageName + '.aspx',
    '/' + pageName,
    normLower,
    normNoAspx,
    pathOnly.toLowerCase(),
  ];

  for (const c of candidates) {
    if (ROUTE_MAP[c]) {
      return ROUTE_MAP[c];
    }
  }





  // If already a clean Angular route (doesn't end in .aspx)
  if (!raw.toLowerCase().endsWith('.aspx')) {
    return '/' + norm;
  }

  return '/' + pageName;
}





export interface RoleDto {
  RoleId: number;
  RoleName: string;
}

export interface MenuDto {
  MenuId: number;
  MenuName: string;
  MenuLink: string;
  MenuOrder: number;
  IsActive: boolean;
}

export interface SubMenuDto {
  SubMenuId: number;
  SubMenuName: string;
  SubMenuLink: string;
  MenuId: number;
  MenuName: string;
  SubMenuOrder: number;
  IsActive: boolean;
}

export interface SubMenuWithRoleStatusDto extends SubMenuDto {
  AddedOrNot: number;
}

export interface SubMenuRoleMappingDto {
  SMControlId: number;
  SubMenuId: number;
  SubMenuName: string;
  SubMenuLink: string;
  MenuId: number;
  MenuName: string;
  RoleId: number;
  RoleName: string;
}

export interface RoleMenuGridDto {
  MenuId: number;
  MenuName: string;
  RoleId: number;
  RoleName: string;
  NoOfSubMenus: number;
  MenuOrder: number;
}

export interface CreateSubMenuRequest {
  SubMenuName: string;
  SubMenuLink: string;
  MenuId: number;
}

export interface MapRoleScreenRequest {
  RoleId: number;
  MenuId: number;
  SubMenuIds: number[];
}

export interface RenameMenuRequest {
  NewName: string;
}

export interface RemoveSubMenuRoleRequest {
  SubMenuId: number;
  SMControlId: number;
}

@Injectable({ providedIn: 'root' })
export class RoleMenuService {
  private readonly api = `${environment.apiUrl}/IT`;
  private sidebarTreeCache = new Map<number, Observable<any>>();

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
  ) {}

  // Fallback routes from mapLegacyRoute are lower-cased (e.g. /generationfilenonasti) but Angular paths are
  // case-sensitive (GenerationFileNonasti), so match them against the router config ignoring case.
  private resolveRoute(route: string): string {
    const mapped = mapLegacyRoute(route);
    if (!mapped) return mapped;
    const [pathPart, rest] = mapped.split(/(?=[?#])/);
    const path = pathPart.replace(/^\/+/, '');
    const configPaths = this.router.config.map((r) => r.path ?? '');
    if (configPaths.includes(path)) return mapped;
    const match = configPaths.find((p) => p.toLowerCase() === path.toLowerCase());
    return match !== undefined ? '/' + match + (rest || '') : mapped;
  }

  clearSidebarCache(): void {
    this.sidebarTreeCache.clear();
  }

  getRoles(): Observable<RoleDto[]> {
    return this.http.get<RoleDto[]>(`${this.api}/roles`);
  }

  getMenus(): Observable<MenuDto[]> {
    return this.http.get<MenuDto[]>(`${this.api}/menus`);
  }

  getMenusAll(): Observable<MenuDto[]> {
    return this.http.get<MenuDto[]>(`${this.api}/menus/all`);
  }

  getSubMenus(menuId: number): Observable<SubMenuDto[]> {
    return this.http.get<SubMenuDto[]>(`${this.api}/menus/${menuId}/submenus`);
  }

  createSubMenu(req: CreateSubMenuRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.api}/submenus`, req);
  }

  renameMenu(menuId: number, newName: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.api}/menus/${menuId}`, { NewName: newName });
  }

  renameSubMenu(id: number, newName: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.api}/submenus/${id}`, { NewName: newName });
  }

  getSubMenusWithRoleStatus(menuId: number, roleId: number): Observable<SubMenuWithRoleStatusDto[]> {
    return this.http.get<SubMenuWithRoleStatusDto[]>(
      `${this.api}/menus/${menuId}/submenus-with-role-status?roleId=${roleId}`
    );
  }

  getSubMenuMappingsForRole(roleId: number, menuId?: number): Observable<SubMenuRoleMappingDto[]> {
    let url = `${this.api}/roles/${roleId}/submenu-mappings`;
    if (menuId != null) url += `?menuId=${menuId}`;
    return this.http.get<SubMenuRoleMappingDto[]>(url);
  }

  mapScreensToRole(req: MapRoleScreenRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.api}/roles/map-screens`, req);
  }

  getMenuGridForRole(roleId: number): Observable<RoleMenuGridDto[]> {
    return this.http.get<RoleMenuGridDto[]>(`${this.api}/roles/${roleId}/menu-grid`);
  }

  getSubMenusInRole(roleId: number, menuId: number): Observable<SubMenuRoleMappingDto[]> {
    return this.http.get<SubMenuRoleMappingDto[]>(
      `${this.api}/roles/${roleId}/menus/${menuId}/submenus-in-role`
    );
  }

  deleteMenuFromRole(roleId: number, menuId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api}/roles/${roleId}/menus/${menuId}`);
  }

  removeSubMenusFromRole(roleId: number, items: RemoveSubMenuRoleRequest[]): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.api}/roles/${roleId}/remove-submenus`, items);
  }

  getSidebarTreeForRole(roleId: number): Observable<{ label: string; route: string; submenu?: { label: string; route: string }[] }[]> {
    if (this.sidebarTreeCache.has(roleId)) {
      return this.sidebarTreeCache.get(roleId)!;
    }

    const request$ = this.http.get<any[]>(`${this.api}/sidebar-tree/${roleId}`).pipe(
      map((rawItems) => {
        if (!Array.isArray(rawItems)) return [];
        return rawItems
          .map((item) => {
            const label = cleanMenuLabel(item.label || item.Label || '');
            const rawRoute = item.route || item.Route || '';
            const rawSubmenu = item.submenu || item.Submenu || [];

            const submenu = Array.isArray(rawSubmenu)
              ? rawSubmenu
                  .map((sub: any) => ({
                    label: cleanMenuLabel(sub.label || sub.Label || ''),
                    route: routeForParentMenu(this.resolveRoute(sub.route || sub.Route || ''), label),
                  }))
                  .filter((sub) => sub.route !== '/home' && sub.route !== '/' && sub.route !== '/welcome')
                  // Several legacy links can map to one Angular page (e.g. PO-Cell "Extension Entry" and
                  // "Extension Entry - HO" both → /POSupplyHO); keep only the first so the page is listed once.
                  .filter((sub, idx, all) => all.findIndex((s) => s.route === sub.route) === idx)
              : undefined;

            return {
              label,
              route: this.resolveRoute(rawRoute),
              submenu: submenu && submenu.length > 0 ? submenu : undefined,
            };
          })
          .filter((item) => !!item.label && (!!item.route || (item.submenu && item.submenu.length > 0)));
      }),
      shareReplay(1)
    );

    this.sidebarTreeCache.set(roleId, request$);
    return request$;
  }
}


