// Setting the license key for AG Grid
agGrid.LicenseManager.setLicenseKey("Using_this_{AG_Grid}_Enterprise_key_{AG-060784}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Melexis_Technologies_NV}_is_granted_a_{Single_Application}_Developer_License_for_the_application_{Melexis}_only_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_working_on_{Melexis}_need_to_be_licensed___{Melexis}_has_been_granted_a_Deployment_License_Add-on_for_{1}_Production_Environment___This_key_works_with_{AG_Grid}_Enterprise_versions_released_before_{25_June_2025}____[v3]_[01]_MTc1MDgwNjAwMDAwMA==8ae6b9bd8cf084846d6687ff9becd192");


// ===== Settings =====
var DATA_URL = 'https://api.github.com/repos/MelexisBC/Wizard--Supporting-Tools-Data/contents/Supporting-Tools-Wizard-Data.csv';
var EXPORT_FILE_PREFIX = 'Melexis_Supporting_Tools';

// Column order used for the Excel / CSV exports (CSV header names; the empty first header is renamed to 'Category')
var EXPORT_FIELDS = [];


// ===== Helpers =====

// Returns the value of a field for a row, or for the first product row of a group
function getRowValue(params, field) {
    if (params.data) return params.data[field];
    if (params.node && params.node.group && params.node.allLeafChildren && params.node.allLeafChildren.length > 0) {
        return params.node.allLeafChildren[0].data[field];
    }
    return '';
}

// Adds https:// to links like "melexis.com/ptc-05"
function normalizeUrl(url) {
    if (!url) return '';
    url = String(url).trim();
    if (!url) return '';
    if (/^https?:\/\//i.test(url)) return url;
    if (url.indexOf('//') === 0) return 'https:' + url;
    return 'https://' + url;
}

// Group rows show a value only when all part numbers of that product share it
function sameValueAgg(params) {
    var values = params.values.filter(function(v) {
        return v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0);
    });
    if (values.length === 0) return '';
    var first = JSON.stringify(values[0]);
    for (var i = 1; i < values.length; i++) {
        if (JSON.stringify(values[i]) !== first) return '';
    }
    return values[0];
}

// Multi-value cells use '|' as separator (e.g. "PTC04-DB-922xx|PTC04-DB-HALL06")
function splitValueGetter(field) {
    return function(params) {
        if (!params.data) return null;
        var cellValue = params.data[field];
        if (!cellValue) return [];
        return cellValue.split('|').map(function(value) { return value.trim(); }).filter(Boolean);
    };
}

function listValueFormatter(params) {
    if (!params.value) return '';
    return Array.isArray(params.value) ? params.value.join(', ') : params.value;
}

function uniqueListValues(field) {
    var getter = splitValueGetter(field);
    return function(params) {
        setTimeout(function() {
            var uniqueValues = new Set();
            params.api.forEachLeafNode(function(node) {
                getter({ data: node.data }).forEach(function(value) { uniqueValues.add(value); });
            });
            params.success(Array.from(uniqueValues).sort());
        }, 0);
    };
}

function numberValueGetter(field) {
    return function(params) {
        if (!params.data) return null;
        var num = parseFloat(params.data[field]);
        return isNaN(num) ? null : num;
    };
}

// Text that links to the URL stored in another column (e.g. "PTC-05-003" -> PTC-05 link)
function linkedTextRenderer(urlField) {
    return function(params) {
        var text = listValueFormatter(params);
        if (!text) return '';
        var url = normalizeUrl(getRowValue(params, urlField));
        if (!url) return text;
        var link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.style.cssText = 'color: inherit; text-decoration: underline;';
        link.textContent = text;
        return link;
    };
}

function iconLinkRenderer(iconClass, title, extraStyle) {
    return function(params) {
        var url = normalizeUrl(params.value);
        if (!url) return '';
        var link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.style.cssText = 'color: inherit; text-decoration: none;';
        var icon = document.createElement('i');
        icon.className = iconClass;
        icon.title = title;
        if (extraStyle) icon.style.cssText = extraStyle;
        link.appendChild(icon);
        return link;
    };
}

var numberComparator = function(valueA, valueB) {
    if (valueA == null && valueB == null) return 0;
    if (valueA == null) return -1;
    if (valueB == null) return 1;
    return valueA - valueB;
};

// Standard filter: free text + list of values
var textAndSetFilter = {
    filter: 'agMultiColumnFilter',
    filterParams: {
        filters: [
            { filter: 'agTextColumnFilter' },
            { filter: 'agSetColumnFilter', filterParams: { suppressSyncValues: false, refreshValuesOnOpen: true } }
        ]
    }
};

// Filter for '|' separated columns
function listFilter(field) {
    return {
        filter: 'agSetColumnFilter',
        valueGetter: splitValueGetter(field),
        valueFormatter: listValueFormatter,
        filterParams: {
            values: uniqueListValues(field),
            suppressSyncValues: false,
            refreshValuesOnOpen: true
        }
    };
}


// ===== Grid =====
var gridOptions = {

    overlayNoRowsTemplate: '<span class="ag-overlay-no-rows-center">Loading data...</span>', // Using this for both loading and no data

    onGridReady: function() {
        // Show 'Loading...' message initially
        gridOptions.api.showNoRowsOverlay();
        updateButtonStates();
    },

    defaultColDef: {
        resizable: true,
        sortable: true,
        floatingFilter: false,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        unSortIcon: true,
        aggFunc: sameValueAgg,
        menuTabs: ['filterMenuTab', 'generalMenuTab', 'columnsMenuTab'],
        tooltipValueGetter: function(params) {
            // Show tooltip only if the cell content is long
            var displayValue = params.valueFormatted || params.value;
            return (displayValue && String(displayValue).length > 20) ? String(displayValue) : null;
        }
    },
    tooltipShowDelay: 0,
    tooltipMouseTrack: true,
    tooltipHideDelay: 5000,

    // One collapsible row per product, with its part numbers underneath
    groupDisplayType: 'singleColumn',
    groupDefaultExpanded: 0,
    suppressAggFuncInHeader: true,
    groupSelectsChildren: true,
    groupSelectsFiltered: true,
    autoGroupColumnDef: {
        headerName: 'Product',
        headerTooltip: 'Product',
        minWidth: 170,
        maxWidth: 200,
        pinned: 'left',
        cellRendererParams: {
            checkbox: true,
            suppressCount: false
        }
    },

    domLayout: 'normal',
    onSelectionChanged: function() {
        var selectedRows = getSelectedPartRows();
        var deselectButton = document.getElementById('deselectAllButton');
        var exportButton = document.getElementById('exportSelectedButton');
        var selectAllButton = document.getElementById('selectAllButton');

        // Show or hide the buttons based on row selection
        if (selectedRows.length > 0) {
            deselectButton.classList.add('show');
            exportButton.classList.add('show');
            selectAllButton.classList.add('show');
        } else {
            deselectButton.classList.remove('show');
            exportButton.classList.remove('show');
            selectAllButton.classList.remove('show');
        }
        updateButtonStates();
    },
    getContextMenuItems: function() {
        return [
            {
                name: 'Export complete table',
                subMenu: [
                    {
                        name: 'CSV Export',
                        action: function() { exportCompleteTableAsCsv(); },
                        icon: '<span class="far fa-file-excel"></span>'
                    },
                    {
                        name: 'Excel Export',
                        action: function() { exportCompleteTableAsExcel(); },
                        icon: '<span class="far fa-file-excel"></span>'
                    }
                ],
                icon: '<span class="far fa-file-excel"></span>'
            },
            'separator',
            'expandAll',
            'contractAll'
        ];
    },
    sideBar: {
        position: 'left',
        toolPanels: [
            {
                id: 'filters',
                labelDefault: 'Filters',
                labelKey: 'filters',
                iconKey: 'filter',
                toolPanel: 'agFiltersToolPanel',
                width: 400,
                minWidth: 150,
                maxWidth: 1000,
                toolPanelParams: {
                    suppressFilterSearch: true,
                    suppressExpandAll: true,
                },
            },
            {
                id: 'columns',
                labelDefault: 'Columns',
                labelKey: 'columns',
                iconKey: 'columns',
                toolPanel: 'agColumnsToolPanel',
                toolPanelParams: {
                    defaultGroupExpanded: false,
                    suppressRowGroups: true,
                    suppressValues: true,
                    suppressPivots: true,
                    suppressPivotMode: true,
                    suppressColumnFilter: true,
                    suppressColumnSelectAll: false,
                    suppressColumnExpandAll: false,
                    suppressSyncLayoutWithGrid: false
                },
            },
        ],
        defaultToolPanel: null,
    },
    columnDefs: [
        Object.assign({
            headerName: 'Product',
            field: 'PRODUCT',
            rowGroup: true,
            hide: true,
            headerTooltip: 'Product'
        }, textAndSetFilter),
        Object.assign({
            headerName: 'Category',
            field: 'Category',
            maxWidth: 160,
            headerTooltip: 'Product category'
        }, textAndSetFilter),
        Object.assign({
            headerName: 'Type',
            field: 'Type',
            minWidth: 220,
            maxWidth: 260,
            headerTooltip: 'Type'
        }, textAndSetFilter),
        Object.assign({
            headerName: 'Status',
            field: 'Status',
            maxWidth: 120,
            headerTooltip: 'Status'
        }, textAndSetFilter),
        Object.assign({
            headerName: 'Part number',
            field: 'Part number',
            minWidth: 230,
            maxWidth: 280,
            headerTooltip: 'Ordering code',
            aggFunc: null,
            cellRenderer: function(params) {
                var partNumber = params.value;
                if (!partNumber || (params.node && params.node.group)) return '';

                var container = document.createElement('span');

                var span = document.createElement('span');
                span.style.marginRight = '8px';
                span.textContent = partNumber;
                container.appendChild(span);

                var icon = document.createElement('i');
                icon.className = 'fa fa-copy copy-icon';
                icon.style.cssText = 'cursor: pointer; color: #00354b; font-size: 12px; opacity: 0; transition: opacity 0.2s ease;';
                icon.title = 'Copy part number';
                icon.addEventListener('click', function(e) {
                    e.stopPropagation(); // don't toggle the row selection
                    copyToClipboard(partNumber);
                });
                container.appendChild(icon);

                return container;
            }
        }, textAndSetFilter),
        Object.assign({
            headerName: 'Product-package',
            field: 'PRODUCT-PACKAGE',
            maxWidth: 160,
            hide: true,
            headerTooltip: 'Product-package'
        }, textAndSetFilter),
        Object.assign({
            headerName: 'Package',
            field: 'Package',
            minWidth: 170,
            maxWidth: 220,
            headerTooltip: 'Package'
        }, textAndSetFilter),
        {
            headerName: 'Datasheet',
            field: 'Datasheet',
            maxWidth: 110,
            sortable: false,
            headerTooltip: 'Download datasheet',
            cellRenderer: iconLinkRenderer('fa fa-file-pdf', 'Download datasheet', 'font-size: 18px; color: #00354b;')
        },
        Object.assign({
            headerName: 'Production HW',
            field: 'Production HW',
            maxWidth: 140,
            headerTooltip: 'Production hardware',
            cellRenderer: linkedTextRenderer('Production HW weblink')
        }, textAndSetFilter),
        {
            headerName: 'ICs per product',
            field: 'ICs per product',
            maxWidth: 120,
            headerTooltip: 'ICs per product',
            valueGetter: numberValueGetter('ICs per product'),
            comparator: numberComparator,
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    { filter: 'agNumberColumnFilter', filterParams: { filterOptions: ['equals', 'greaterThan', 'lessThanOrEqual', 'inRange'] } },
                    { filter: 'agSetColumnFilter', filterParams: { suppressSyncValues: false, refreshValuesOnOpen: true } }
                ]
            }
        },
        Object.assign({
            headerName: 'PTC-05 revision',
            field: 'PTC-05 revision',
            maxWidth: 140,
            headerTooltip: 'PTC-05 revision',
            cellRenderer: linkedTextRenderer('PTC-05 link')
        }, textAndSetFilter),
        Object.assign({
            headerName: 'PTC-05 PSF rev',
            field: 'PTC-05 PSF rev',
            maxWidth: 130,
            headerTooltip: 'PTC-05 PSF revision'
        }, textAndSetFilter),
        Object.assign({
            headerName: 'PTC-04 DB',
            field: 'PTC-04 DB',
            minWidth: 160,
            maxWidth: 360,
            headerTooltip: 'PTC-04 daughterboard',
            cellRenderer: linkedTextRenderer('PTC-04 weblink')
        }, listFilter('PTC-04 DB'))
    ],
    rowData: [],
    rowSelection: 'multiple',
    rowMultiSelectWithClick: true,
    statusBar: {
        statusPanels: [
            { statusPanel: 'agTotalAndFilteredRowCountComponent', align: 'left' },
            { statusPanel: 'agFilteredRowCountComponent', align: 'left' },
            { statusPanel: 'agSelectedRowCountComponent', align: 'left' }
        ],
    },
    onFilterChanged: function() {
        // Open the product groups while filtering or searching, close them again when everything is cleared
        if (hasActiveFilters()) {
            gridOptions.api.expandAll();
        } else {
            gridOptions.api.collapseAll();
        }
        updateClearFiltersButton();
    }
};


// ===== Buttons =====
function hasActiveFilters() {
    var filterModel = gridOptions.api.getFilterModel();
    var searchText = document.getElementById('searchInput').value;
    return Object.keys(filterModel).length > 0 || searchText.trim() !== '';
}

// Function to update the button states based on selection and filter status
function updateButtonStates() {
    if (!gridOptions.api) return;
    var selectedRows = getSelectedPartRows();
    var deselectButton = document.getElementById('deselectAllButton');
    var exportButton = document.getElementById('exportSelectedButton');
    var clearFiltersButton = document.getElementById('clearFiltersButton');

    if (selectedRows.length > 0) {
        deselectButton.classList.remove('disabled');
        exportButton.classList.remove('disabled');
    } else {
        deselectButton.classList.add('disabled');
        exportButton.classList.add('disabled');
    }

    if (hasActiveFilters()) {
        clearFiltersButton.classList.remove('disabled');
    } else {
        clearFiltersButton.classList.add('disabled');
    }
}

// Function to clear all filters (and the search box)
function clearAllFilters() {
    document.getElementById('searchInput').value = '';
    gridOptions.api.setQuickFilter('');
    gridOptions.api.setFilterModel(null);
    gridOptions.api.onFilterChanged();
}

// Function to update the visibility of the clear filters button
function updateClearFiltersButton() {
    var clearFiltersButton = document.getElementById('clearFiltersButton');
    if (hasActiveFilters()) {
        clearFiltersButton.classList.add('show');
    } else {
        clearFiltersButton.classList.remove('show');
    }
    updateButtonStates();
}

// Select all rows that match the current filters
function selectAllRows() {
    gridOptions.api.selectAllFiltered();
    updateButtonStates();
}

function deselectAllRows() {
    gridOptions.api.deselectAll();
    document.getElementById('deselectAllButton').classList.remove('show');
    document.getElementById('exportSelectedButton').classList.remove('show');
    document.getElementById('selectAllButton').classList.remove('show');
    updateButtonStates();
}

function onButton(id, action) {
    document.getElementById(id).addEventListener('click', function(e) {
        e.preventDefault();
        if (e.currentTarget.classList.contains('disabled')) return;
        action();
    });
}

onButton('selectAllButton', selectAllRows);
onButton('deselectAllButton', deselectAllRows);
onButton('exportSelectedButton', exportSelectedRowsToExcel);
onButton('clearFiltersButton', clearAllFilters);


// ===== Create grid and load data =====
var gridDiv = document.querySelector('#ag-grid');
new agGrid.Grid(gridDiv, gridOptions);

function showOverlayMessage(message) {
    gridOptions.api.showNoRowsOverlay();
    var overlay = document.querySelector('.ag-overlay-no-rows-center');
    if (overlay) overlay.textContent = message;
}

function prepareRows(rows) {
    // Trim all values
    rows.forEach(function(row) {
        Object.keys(row).forEach(function(key) {
            if (typeof row[key] === 'string') row[key] = row[key].trim();
        });
    });

    // Drop empty or broken rows (no product)
    rows = rows.filter(function(row) { return row['PRODUCT']; });

    // The sheet adds a product row (without part number) above each product.
    // The grid builds its own product rows, so keep those only for products without any part number.
    var productsWithParts = new Set();
    rows.forEach(function(row) {
        if (row['Part number']) productsWithParts.add(row['PRODUCT']);
    });
    return rows.filter(function(row) {
        return row['Part number'] || !productsWithParts.has(row['PRODUCT']);
    });
}

fetch(DATA_URL, {
    headers: {
        'Accept': 'application/vnd.github.v3.raw'  // This forces the GitHub API to return the raw file content
    }
})
    .then(function(response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.text();
    })
    .then(function(csv) {
        var parsed = Papa.parse(csv, {
            header: true,
            skipEmptyLines: true,
            transformHeader: function(header) {
                header = header.trim();
                return header === '' ? 'Category' : header;
            }
        });
        EXPORT_FIELDS = parsed.meta.fields;
        var rows = prepareRows(parsed.data);

        if (rows.length > 0) {
            gridOptions.api.setRowData(rows);
            gridOptions.api.hideOverlay();
        } else {
            showOverlayMessage('No data to display');
        }

        autoSizeAllColumns();
        updateButtonStates();
    })
    .catch(function(error) {
        console.error('Error fetching data:', error);
        showOverlayMessage('Error fetching data');
    });


// Search
var searchInput = document.querySelector('#searchInput');
searchInput.addEventListener('input', function() {
    gridOptions.api.setQuickFilter(searchInput.value);
    gridOptions.api.onFilterChanged();
});


// ===== Export =====
function getSelectedPartRows() {
    if (!gridOptions.api) return [];
    return gridOptions.api.getSelectedNodes()
        .filter(function(node) { return !node.group && node.data; })
        .map(function(node) { return node.data; });
}

function getAllPartRows() {
    var rows = [];
    gridOptions.api.forEachLeafNode(function(node) {
        if (node.data) rows.push(node.data);
    });
    return rows;
}

// Header names and values always come from the same field list, so they can never shift
function exportValue(row, field) {
    var value = row[field] || '';
    if (/link|datasheet/i.test(field)) return normalizeUrl(value);
    return value.split('|').map(function(v) { return v.trim(); }).join(', ');
}

function buildExportTable(rows) {
    return {
        headers: EXPORT_FIELDS.slice(),
        data: rows.map(function(row) {
            return EXPORT_FIELDS.map(function(field) { return exportValue(row, field); });
        })
    };
}

function downloadBlob(blob, fileName) {
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function() { URL.revokeObjectURL(link.href); }, 1000);
}

async function exportRowsToExcel(rows, fileName) {
    if (rows.length === 0) {
        console.warn('No rows to export.');
        return;
    }
    var table = buildExportTable(rows);
    var workbook = new ExcelJS.Workbook();
    var worksheet = workbook.addWorksheet('Sheet1');

    worksheet.addRow(table.headers);
    table.data.forEach(function(values) { worksheet.addRow(values); });

    table.headers.forEach(function(header, index) {
        var cell = worksheet.getCell(1, index + 1);
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF00354B' } };
        cell.font = { color: { argb: 'FFFFFFFF' }, bold: true };
        worksheet.getColumn(index + 1).width = Math.max(20, header.length);
    });

    var buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), fileName);
}

function exportSelectedRowsToExcel() {
    return exportRowsToExcel(getSelectedPartRows(), EXPORT_FILE_PREFIX + '_Selected_Rows.xlsx');
}

function exportCompleteTableAsExcel() {
    return exportRowsToExcel(getAllPartRows(), EXPORT_FILE_PREFIX + '_Complete_Table.xlsx');
}

function exportCompleteTableAsCsv() {
    var table = buildExportTable(getAllPartRows());
    if (table.data.length === 0) {
        console.warn('No data available for export.');
        return;
    }
    var csv = Papa.unparse({ fields: table.headers, data: table.data }, { delimiter: ';' });
    // BOM so Excel opens special characters (®, °) correctly
    downloadBlob(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), EXPORT_FILE_PREFIX + '_Complete_Table.csv');
}


// ===== Other =====

// Function to auto-size all columns
function autoSizeAllColumns() {
    var allColumnIds = gridOptions.columnApi.getColumns().map(function(column) { return column.getColId(); });
    gridOptions.columnApi.autoSizeColumns(allColumnIds);

    // Use the remaining space on wide screens
    var usedWidth = gridOptions.columnApi.getAllDisplayedColumns().reduce(function(sum, column) {
        return sum + column.getActualWidth();
    }, 0);
    if (usedWidth < gridDiv.clientWidth - 40) {
        gridOptions.api.sizeColumnsToFit();
    }
}

// Function to copy text to clipboard
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).catch(function(err) {
        console.error('Could not copy text: ', err);
        // Fallback for older browsers
        var textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
    });
}
