// Setting the license key for AG Grid
agGrid.LicenseManager.setLicenseKey("Using_this_{AG_Grid}_Enterprise_key_{AG-060784}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Melexis_Technologies_NV}_is_granted_a_{Single_Application}_Developer_License_for_the_application_{Melexis}_only_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_working_on_{Melexis}_need_to_be_licensed___{Melexis}_has_been_granted_a_Deployment_License_Add-on_for_{1}_Production_Environment___This_key_works_with_{AG_Grid}_Enterprise_versions_released_before_{25_June_2025}____[v3]_[01]_MTc1MDgwNjAwMDAwMA==8ae6b9bd8cf084846d6687ff9becd192");


document.addEventListener('DOMContentLoaded', function() {
    const selectAllButton = document.getElementById('selectAllButton');
    const deselectAllButton = document.getElementById('deselectAllButton');
    const exportSelectedButton = document.getElementById('exportSelectedButton');
    const clearFiltersButton = document.getElementById('clearFiltersButton');

    // Remove any existing event listeners
    selectAllButton.replaceWith(selectAllButton.cloneNode(true));
    deselectAllButton.replaceWith(deselectAllButton.cloneNode(true));
    exportSelectedButton.replaceWith(exportSelectedButton.cloneNode(true));
    clearFiltersButton.replaceWith(clearFiltersButton.cloneNode(true));

    document.getElementById('selectAllButton').addEventListener('click', selectAllRows);
    document.getElementById('deselectAllButton').addEventListener('click', deselectAllRows);
    document.getElementById('exportSelectedButton').addEventListener('click', function(e) {
        e.preventDefault(); // Prevent default action
        e.stopPropagation(); // Prevent the event from bubbling up
        console.log("Custom Export button clicked");
        exportSelectedRowsToExcel();
    });
    document.getElementById('clearFiltersButton').addEventListener('click', clearAllFilters);
});


// Helper functions for 'Sensor interface' column
function SensorInterfaceValueGetter(params) {
    const cellValue = params.data['Sensor interface'];
    if (!cellValue) return [];
    return cellValue.split('|').map(value => value.trim());
}

function SensorInterfaceValueFormatter(params) {
    if (!params.value) return '';
    return params.value.join(', ');
}

function getUniqueSensorInterfaceValues(params) {
    setTimeout(function() {
        const uniqueValues = new Set();
        params.api.forEachNodeAfterFilter((node) => {
            const SensorInterfaceValues = SensorInterfaceValueGetter({ data: node.data });
            SensorInterfaceValues.forEach(value => uniqueValues.add(value));
        });
        const uniqueValuesArray = Array.from(uniqueValues).sort();
        params.success(uniqueValuesArray);
    }, 0);
}

// Helper functions for 'Special' column
function SpecialValueGetter(params) {
    const cellValue = params.data['Special'];
    if (!cellValue) return [];
    return cellValue.split('|').map(value => value.trim());
}

function SpecialValueFormatter(params) {
    if (!params.value) return '';
    return params.value.join(', ');
}

function getSpecialValues(params) {
    setTimeout(function() {
        const uniqueValues = new Set();
        params.api.forEachNodeAfterFilter((node) => {
            const SpecialValues = SpecialValueGetter({ data: node.data });
            SpecialValues.forEach(value => uniqueValues.add(value));
        });
        const uniqueValuesArray = Array.from(uniqueValues).sort();
        params.success(uniqueValuesArray);
    }, 0);
}


// Helper functions for 'Package' column
function PackageValueGetter(params) {
    const cellValue = params.data['Package'];
    if (!cellValue) return [];
    return cellValue.split('|').map(value => value.trim());
}

function PackageValueFormatter(params) {
    if (!params.value) return '';
    return params.value.join(', ');
}

function getPackageValues(params) {
    setTimeout(function() {
        const uniqueValues = new Set();
        params.api.forEachNodeAfterFilter((node) => {
            const PackageValues = PackageValueGetter({ data: node.data });
            PackageValues.forEach(value => uniqueValues.add(value));
        });
        const uniqueValuesArray = Array.from(uniqueValues).sort();
        params.success(uniqueValuesArray);
    }, 0);
}


// Helper functions for 'MotorPowerRange' column
function MotorPowerRangeValueGetter(params) {
    const cellValue = params.data['Motor power range'];
    if (!cellValue) return [];
    return cellValue.split('|').map(value => value.trim());
}

function MotorPowerRangeValueFormatter(params) {
    if (!params.value) return '';
    return params.value.join(', ');
}

function getMotorPowerRangeValues(params) {
    setTimeout(function() {
        const uniqueValues = new Set();
        params.api.forEachNodeAfterFilter((node) => {
            const MotorPowerRangeValues = MotorPowerRangeValueGetter({ data: node.data });
            MotorPowerRangeValues.forEach(value => uniqueValues.add(value));
        });
        const uniqueValuesArray = Array.from(uniqueValues).sort();
        params.success(uniqueValuesArray);
    }, 0);
}





var gridOptions = {

    overlayNoRowsTemplate: '<span class="ag-overlay-no-rows-center">Loading data...</span>', // Using this for both loading and no data
    
    onGridReady: function() {
        // Show 'Loading...' message initially
        gridOptions.api.showNoRowsOverlay();  
    },

    defaultColDef: {
        resizable: true,
        sortable: true,
        floatingFilter: false,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        menuTabs: ['filterMenuTab', 'generalMenuTab', 'columnsMenuTab'],
        tooltipValueGetter: function(params) {
            // Show tooltip only if the cell content is truncated
            const cellValue = params.value;
            const cellDisplayValue = params.valueFormatted || cellValue;
            return (cellValue && cellDisplayValue && cellValue.length > 30) ? cellValue : null;
        }
    },
    tooltipShowDelay: 0,
    tooltipMouseTrack: true,
    tooltipHideDelay: 5000,


    domLayout: 'normal',
    onSelectionChanged: function() {
        var selectedRows = gridOptions.api.getSelectedRows();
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
        updateButtonStates(); // Call the function to update button states
    },
    getContextMenuItems: function(params) {
        var result = [
            {
                name: 'Export complete table',
                subMenu: [
                    {
                        name: 'CSV Export',
                        action: function() {
                            console.log("Context Menu: CSV Export");
                            exportCompleteTableAsCsv();
                        },
                        icon: '<span class="far fa-file-excel"></span>'
                    },
                    {
                        name: 'Excel Export',
                        action: function() {
                            console.log("Context Menu: Excel Export");
                            exportCompleteTableAsExcel();
                        },
                        icon: '<span class="far fa-file-excel"></span>'
                    }
                ],
                icon: '<span class="far fa-file-excel"></span>'
            }
            // Removed the 'Export selected rows to Excel' context menu item to avoid conflicts
        ];
        return result;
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
        {
            headerName: 'Type',
            field: 'Type',
            unSortIcon: true,
            maxWidth: 150,
            headerTooltip: 'Type',
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    { filter: 'agTextColumnFilter' },
                    { filter: 'agSetColumnFilter', filterParams: { suppressSyncValues: false, refreshValuesOnOpen: true } }
                ]
            }
          },
        {
            headerName: 'Status',
            field: 'Status',
            unSortIcon: true,
            maxWidth: 120,
            headerTooltip: 'Status',
            hide: true,
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    { filter: 'agTextColumnFilter' },
                    { filter: 'agSetColumnFilter', filterParams: { suppressSyncValues: false, refreshValuesOnOpen: true } }
                ]
            }
        },
{
    headerName: 'Part number',
    field: 'Part number',
    unSortIcon: true,
    headerTooltip: 'Ordering code',
    maxWidth: 120,
    filter: 'agMultiColumnFilter',
    filterParams: {
        filters: [
            { filter: 'agTextColumnFilter' },
            { filter: 'agSetColumnFilter', filterParams: { suppressSyncValues: false, refreshValuesOnOpen: true } }
        ]
    },     
    cellRenderer: function(params) {
        var productPageUrl = params.data['Product page'];
        var partNumber = params.value;

        var container = document.createElement('span');

        if (productPageUrl) {
            var link = document.createElement('a');
            link.href = productPageUrl;
            link.target = '_blank';
            link.style.cssText = 'color: inherit; text-decoration: underline; margin-right: 8px;';
            link.textContent = partNumber;
            container.appendChild(link);
        } else {
            var span = document.createElement('span');
            span.style.marginRight = '8px';
            span.textContent = partNumber;
            container.appendChild(span);
        }

        var icon = document.createElement('i');
        icon.className = 'fa fa-copy copy-icon';
        icon.style.cssText = 'cursor: pointer; color: #00354b; font-size: 12px; opacity: 0; transition: opacity 0.2s ease;';
        icon.title = 'Copy part number';
        icon.addEventListener('click', function() {
            copyToClipboard(partNumber);
        });
        container.appendChild(icon);

        return container;
    }
},

        {
                headerName: 'Product abstract',
                field: 'Product abstract',
                maxWidth: 120,
                headerTooltip: 'Download product abstract',
                cellRenderer: function(params) {
                    if (params.value) {
                        return `<a href="${params.value}" target="_blank" style="color: inherit; text-decoration: none;">
                                    <i class="fa fa-file-pdf" style="font-size: 18px; color: #00354b;" title="Download product abstract"></i>
                                </a>`;
                    } else {
                        return '';
                    }
                }
        },
                {
            headerName: 'Driver / Pre-Driver',
            field: 'Driver / Pre-Driver',
            unSortIcon: true,
            headerTooltip: 'Driver / Pre-Driver',
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    { filter: 'agTextColumnFilter' },
                    { filter: 'agSetColumnFilter', filterParams: { suppressSyncValues: false, refreshValuesOnOpen: true } }
                ]
            }
        },
        {
            headerName: 'Drive current per phase [A]',
            field: 'Drive current per phase',
            unSortIcon: true,
            maxWidth: 150,
            headerTooltip: 'Drive current per phase [A]',
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    { filter: 'agTextColumnFilter' },
                    { filter: 'agSetColumnFilter', filterParams: { suppressSyncValues: false, refreshValuesOnOpen: true } }
                ]
            }
        },
          {
            headerName: 'Motor power range [Supply]',
            field: 'Motor power range',
            unSortIcon: true,
            minWidth: 180,
            headerTooltip: 'Motor power range [Supply]',
            filter: 'agSetColumnFilter',
            valueGetter: MotorPowerRangeValueGetter,
            filterParams: {
              values: getMotorPowerRangeValues,
              suppressSyncValues: false,
              refreshValuesOnOpen: true
            },
            valueFormatter: MotorPowerRangeValueFormatter,
          },


        {
            headerName: 'Motor voltage range [V]',
            field: 'Motor voltage range',
            unSortIcon: true,
            maxWidth: 150,
            headerTooltip: 'Motor voltage range [V]',
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    { filter: 'agTextColumnFilter' },
                    { filter: 'agSetColumnFilter', filterParams: { suppressSyncValues: false, refreshValuesOnOpen: true } }
                ]
            }
        },
        {
            headerName: 'IO pins',
            field: 'IO pins',
            maxWidth: 140,
            unSortIcon: true,
            headerTooltip: 'IO pins (analog, digital)',
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    { filter: 'agTextColumnFilter' },
                    { filter: 'agSetColumnFilter', filterParams: { suppressSyncValues: false, refreshValuesOnOpen: true } }
                ]
            }
        },
                {
            headerName: 'Motor current sense',
            field: 'Motor current sense',
            unSortIcon: true,
            minWidth: 210,
            headerTooltip: 'Motor current sense',
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    { filter: 'agTextColumnFilter' },
                    { filter: 'agSetColumnFilter', filterParams: { suppressSyncValues: false, refreshValuesOnOpen: true } }
                ]
            }
        },
          
        {
            headerName: 'Sensor interface',
            field: 'Sensor interface',
            minWidth: 210,
            unSortIcon: true,
            headerTooltip: 'Sensor interface (3.3 V supply)',
            filter: 'agSetColumnFilter',
            valueGetter: SensorInterfaceValueGetter,
            filterParams: {
              values: getUniqueSensorInterfaceValues,
              suppressSyncValues: false,
              refreshValuesOnOpen: true
            },
            valueFormatter: SensorInterfaceValueFormatter,
          },

        {
            headerName: 'Sensorless support',
            field: 'Sensorless support',
            maxWidth: 130,
            unSortIcon: true,
            headerTooltip: 'Sensorless support (hw + sw)',
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    { filter: 'agTextColumnFilter' },
                    { filter: 'agSetColumnFilter', filterParams: { suppressSyncValues: false, refreshValuesOnOpen: true } }
                ]
            }
        },
        {
            headerName: 'Junction temperature [°C]',
            field: 'Junction temperature',
            maxWidth: 170,
            unSortIcon: true,
            headerTooltip: 'Maximum IC temperature (with validated mission profile)',
            comparator: (valueA, valueB) => {
                if (valueA == null && valueB == null) return 0;
                if (valueA == null) return -1;
                if (valueB == null) return 1;
        
                const numA = parseFloat(valueA);
                const numB = parseFloat(valueB);
        
                if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
                if (!isNaN(numA)) return -1;
                if (!isNaN(numB)) return 1;
        
                if (valueA < valueB) return -1;
                if (valueA > valueB) return 1;
                return 0;
            },
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    {
                        filter: 'agNumberColumnFilter',
                        filterParams: {
                            filterOptions: ['greaterThan', 'lessThanOrEqual', 'inRange'],
                        }
                    },
                    {
                        filter: 'agSetColumnFilter',
                        filterParams: {
                            suppressSyncValues: false,
                            refreshValuesOnOpen: true
                        }
                    }
                ]
            }
        },
         {
            headerName: 'Package',
            field: 'Package',
            unSortIcon: true,
            minWidth: 180,
            headerTooltip: 'Package',
            filter: 'agSetColumnFilter',
            valueGetter: PackageValueGetter,
            filterParams: {
              values: getPackageValues,
              suppressSyncValues: false,
              refreshValuesOnOpen: true
            },
            valueFormatter: PackageValueFormatter,
          },
        {
            headerName: 'Program memory',
            field: 'Program memory',
            unSortIcon: true,
            headerTooltip: 'Program memory',
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    { filter: 'agTextColumnFilter' },
                    { filter: 'agSetColumnFilter', filterParams: { suppressSyncValues: false, refreshValuesOnOpen: true } }
                ]
            }
        },

   {
            headerName: 'NVRAM [B]',
            field: 'NVRAM',
            maxWidth: 140,
            unSortIcon: true,
            headerTooltip: 'NVRAM [B]',
            comparator: (valueA, valueB) => {
                if (valueA == null && valueB == null) return 0;
                if (valueA == null) return -1;
                if (valueB == null) return 1;
        
                const numA = parseFloat(valueA);
                const numB = parseFloat(valueB);
        
                if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
                if (!isNaN(numA)) return -1;
                if (!isNaN(numB)) return 1;
        
                if (valueA < valueB) return -1;
                if (valueA > valueB) return 1;
                return 0;
            },
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    {
                        filter: 'agNumberColumnFilter',
                        filterParams: {
                            filterOptions: ['greaterThan', 'lessThanOrEqual', 'inRange'],
                        }
                    },
                    {
                        filter: 'agSetColumnFilter',
                        filterParams: {
                            suppressSyncValues: false,
                            refreshValuesOnOpen: true
                        }
                    }
                ]
            }
        },
        {
            headerName: 'RAM [B]',
            field: 'RAM',
            maxWidth: 130,
            unSortIcon: true,
            headerTooltip: 'RAM [B]',
            comparator: (valueA, valueB) => {
                if (valueA == null && valueB == null) return 0;
                if (valueA == null) return -1;
                if (valueB == null) return 1;
        
                const numA = parseFloat(valueA);
                const numB = parseFloat(valueB);
        
                if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
                if (!isNaN(numA)) return -1;
                if (!isNaN(numB)) return 1;
        
                if (valueA < valueB) return -1;
                if (valueA > valueB) return 1;
                return 0;
            },
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    {
                        filter: 'agNumberColumnFilter',
                        filterParams: {
                            filterOptions: ['greaterThan', 'lessThanOrEqual', 'inRange'],
                        }
                    },
                    {
                        filter: 'agSetColumnFilter',
                        filterParams: {
                            suppressSyncValues: false,
                            refreshValuesOnOpen: true
                        }
                    }
                ]
            }
        },

          {
            headerName: 'Special',
            field: 'Special',
            unSortIcon: true,
            headerTooltip: 'Special',
            filter: 'agSetColumnFilter',
            valueGetter: SpecialValueGetter,
            filterParams: {
              values: getSpecialValues,
              suppressSyncValues: false,
              refreshValuesOnOpen: true
            },
            valueFormatter: SpecialValueFormatter,
          },


        {
            headerName: 'AEC-Q100',
            field: 'AEC-Q100',
            unSortIcon: true,
            maxWidth: 140,
            headerTooltip: 'AEC-Q100',
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    { filter: 'agTextColumnFilter' },
                    { filter: 'agSetColumnFilter', filterParams: { suppressSyncValues: false, refreshValuesOnOpen: true } }
                ]
            }
        },
                {
            headerName: 'ASIL level',
            field: 'ASIL level',
            unSortIcon: true,
            maxWidth: 140,
            hide: true,
            headerTooltip: 'Automotive Safety Integrity Level (up to)',
            filter: 'agMultiColumnFilter',
            filterParams: {
                filters: [
                    { filter: 'agTextColumnFilter' },
                    { filter: 'agSetColumnFilter', filterParams: { suppressSyncValues: false, refreshValuesOnOpen: true } }
                ]
            }
        },

        {
            headerName: 'Product page',
            field: 'Product page',
            maxWidth: 120,
            headerTooltip: 'Visit product page',
            cellRenderer: function(params) {
                if(params.value) {
                    return '<a href="' + params.value + '" target="_blank" style="color: inherit; text-decoration: none;"><i class="fa fa-external-link-alt" title="Open product page"></i></a>';
                } else {
                    return '';
                }
            }
        }



    ],
    rowData: [],
    rowSelection: 'multiple',
    statusBar: {
        statusPanels: [
            { statusPanel: 'agTotalAndFilteredRowCountComponent', align: 'left' },
            { statusPanel: 'agFilteredRowCountComponent', align: 'left' },
            { statusPanel: 'agSelectedRowCountComponent', align: 'left' }
        ],
    },
    rowMultiSelectWithClick: true,
    onFilterChanged: function() {
        updateClearFiltersButton();
        updateButtonStates(); // Call the function to update button states
    }
};

// Function to update the button states based on selection and filter status
function updateButtonStates() {
    var selectedRows = gridOptions.api.getSelectedRows();
    var deselectButton = document.getElementById('deselectAllButton');
    var exportButton = document.getElementById('exportSelectedButton');
    var clearFiltersButton = document.getElementById('clearFiltersButton');
    var filterModel = gridOptions.api.getFilterModel();
    var hasFilters = Object.keys(filterModel).length > 0;

    // Update buttons for row selection
    if (selectedRows.length > 0) {
        deselectButton.classList.remove('disabled');
        exportButton.classList.remove('disabled');
    } else {
        deselectButton.classList.add('disabled');
        exportButton.classList.add('disabled');
    }

    // Update button for filters
    if (hasFilters) {
        clearFiltersButton.classList.remove('disabled');
    } else {
        clearFiltersButton.classList.add('disabled');
    }
}




// Function to clear all filters
function clearAllFilters() {
    gridOptions.api.setFilterModel(null);
    gridOptions.api.onFilterChanged();
    updateClearFiltersButton(); // Ensure button visibility is updated after clearing filters
}

// Function to update the visibility of the clear filters button
function updateClearFiltersButton() {
    var clearFiltersButton = document.getElementById('clearFiltersButton');
    var filterModel = gridOptions.api.getFilterModel();
    var hasFilters = Object.keys(filterModel).length > 0;

    if (hasFilters) {
        clearFiltersButton.classList.add('show');
    } else {
        clearFiltersButton.classList.remove('show');
    }
    updateButtonStates(); // Call the function to update button states
}

// Get reference to AG-Grid element
var gridDiv = document.querySelector('#ag-grid');

// Create AG-Grid
new agGrid.Grid(gridDiv, gridOptions);

// Ensure updateButtonStates is called when the grid is ready
gridOptions.onGridReady = function() {
    updateButtonStates();
    autoSizeAllColumns(); // Auto-size columns based on content
};



fetch('https://api.github.com/repos/MelexisBC/Wizard--Embedded-Motor-Driver-ICs-Data/contents/Embedded-Motor-Driver-ICs-Wizard-Data.csv ', {
    headers: {
        'Accept': 'application/vnd.github.v3.raw'  // This forces the GitHub API to return the raw file content
    }
})
    .then(function (response) {
        return response.text();
    })
    .then(function (csv) {
        var jsonData = Papa.parse(csv, { header: true }).data;

        // If data exists, set row data and hide the overlay
        if (jsonData.length > 0) {
            gridOptions.api.setRowData(jsonData);
            gridOptions.api.hideOverlay();  // Hide the 'Loading...' message when data is loaded
        } else {
            // Show 'No data to display' message if there's no data
            gridOptions.api.showNoRowsOverlay(); 
            document.querySelector('.ag-overlay-no-rows-center').innerHTML = 'No data to display';
        }

        autoSizeAllColumns();
        updateButtonStates();
    })
    .catch(function (error) {
        console.error('Error fetching data:', error);
        // In case of an error, show 'No data to display' message
        gridOptions.api.showNoRowsOverlay();
        document.querySelector('.ag-overlay-no-rows-center').innerHTML = 'Error fetching data';
    });


// Search
var searchInput = document.querySelector('#searchInput');

searchInput.addEventListener('input', function() {
var searchText = searchInput.value;
gridOptions.api.setQuickFilter(searchText);
updateButtonStates(); // Call the function to update button states
});

async function exportSelectedRowsToExcel() {
var selectedRows = gridOptions.api.getSelectedRows();
console.log("Export function triggered with selected rows: ", selectedRows);

if (selectedRows.length > 0) {
    // Create a new workbook and worksheet
    var workbook = new ExcelJS.Workbook();
    var worksheet = workbook.addWorksheet('Sheet1');

    // Initialize an empty array to hold the headers
    var headers = [];

    // Function to process each column definition
    function processColumnDefs(columnDefs) {
        columnDefs.forEach(def => {
            // If the column has children, append the parent header name to each child's header
            if (def.children && def.children.length > 0) {
                def.children.forEach(childDef => {
                    headers.push(def.headerName || childDef.field);
                });
            } else {
                // For columns without children, simply add the header name
                headers.push(def.headerName || def.field);
            }
        });
    }

    // Process all column definitions to populate the headers array
    processColumnDefs(gridOptions.columnDefs);

    // Add headers to the worksheet
    worksheet.addRow(headers);

    // Add rows to the worksheet
    selectedRows.forEach(rowData => {
        worksheet.addRow(Object.values(rowData));
    });

    // Apply styles to the header
    headers.forEach((header, index) => {
        var cell = worksheet.getCell(1, index + 1);
        cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF00354B' }
        };
        cell.font = {
            color: { argb: 'FFFFFFFF' },
            bold: true
        };
    });

    // Set column widths based on the length of the header text
    worksheet.columns.forEach((column, index) => {
        const maxLength = headers[index].length;
        column.width = maxLength < 20 ? 20 : maxLength;
    });

    // Write the workbook to file
    var buffer = await workbook.xlsx.writeBuffer();
    var blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'Melexis_Embedded_Motor_Driver_ICs_Selected_Rows.xlsx';
    console.log("Download link created and clicked");
    link.click();
} else {
    console.warn('No rows selected for export.');
}
}

// Function to select all rows
function selectAllRows() {
console.log("Select All Rows button clicked"); // Debugging line
if (gridOptions && gridOptions.api) {
    gridOptions.api.selectAll();
    updateButtonStates(); // Ensure button states are updated
} else {
    console.error('Grid API is not available.');
}
}

// Function to deselect all rows
function deselectAllRows() {
gridOptions.api.deselectAll();
var deselectButton = document.getElementById('deselectAllButton');
var exportButton = document.getElementById('exportSelectedButton');
var selectAllButton = document.getElementById('selectAllButton');

deselectButton.classList.remove('show');
exportButton.classList.remove('show');
selectAllButton.classList.remove('show');
updateButtonStates(); // Call the function to update button states
}

function exportSelectedRowsToCSV() {
gridOptions.api.exportDataAsCsv({ onlySelected: true });
}

// Function to export complete table as Excel
async function exportCompleteTableAsExcel() {
var allRowData = [];
gridOptions.api.forEachNode(function(node) {
    allRowData.push(node.data);
});

if (allRowData.length > 0) {
    // Create a new workbook and worksheet
    var workbook = new ExcelJS.Workbook();
    var worksheet = workbook.addWorksheet('Sheet1');

    // Initialize an empty array to hold the headers
    var headers = [];

    // Function to process each column definition
    function processColumnDefs(columnDefs) {
        columnDefs.forEach(def => {
            if (def.children && def.children.length > 0) {
                def.children.forEach(childDef => {
                    headers.push(def.headerName || childDef.field);
                });
            } else {
                headers.push(def.headerName || def.field);
            }
        });
    }

    processColumnDefs(gridOptions.columnDefs);

    worksheet.addRow(headers);

    allRowData.forEach(rowData => {
        worksheet.addRow(Object.values(rowData));
    });

    headers.forEach((header, index) => {
        var cell = worksheet.getCell(1, index + 1);
        cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF00354B' }
        };
        cell.font = {
            color: { argb: 'FFFFFFFF' },
            bold: true
        };
    });

    worksheet.columns.forEach((column, index) => {
        const maxLength = headers[index].length;
        column.width = maxLength < 20 ? 20 : maxLength;
    });

    var buffer = await workbook.xlsx.writeBuffer();
    var blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'Melexis_Embedded_Motor_Driver_ICs_Complete_Table.xlsx';
    console.log("Download link for complete table created and clicked");
    link.click();
} else {
    console.warn('No data available for export.');
}
}

// Function to export complete table as CSV
function exportCompleteTableAsCsv() {
var params = {
    suppressQuotes: false,
    allColumns: true
};
gridOptions.api.exportDataAsCsv(params);
}

// Modify button click handlers to prevent actions when disabled
document.getElementById('deselectAllButton').addEventListener('click', function(e) {
if (e.target.classList.contains('disabled')) return;
deselectAllRows();
});

document.getElementById('exportSelectedButton').addEventListener('click', function(e) {
if (e.target.classList.contains('disabled')) return;
exportSelectedRowsToExcel();
});

document.getElementById('clearFiltersButton').addEventListener('click', function(e) {
if (e.target.classList.contains('disabled')) return;
clearAllFilters();
});


// Function to auto-size all columns
function autoSizeAllColumns() {
    var allColumnIds = [];
    gridOptions.columnApi.getColumns().forEach(function (column) {
        allColumnIds.push(column.getColId());
    });
    gridOptions.columnApi.autoSizeColumns(allColumnIds); // Auto-size columns based on content
}

// Function to copy text to clipboard
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(function() {
        // Optional: Show a brief success message
        console.log('Part number copied to clipboard: ' + text);
        // You could add a toast notification here if desired
    }).catch(function(err) {
        console.error('Could not copy text: ', err);
        // Fallback for older browsers
        var textArea = document.createElement("textarea");
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
    });
}