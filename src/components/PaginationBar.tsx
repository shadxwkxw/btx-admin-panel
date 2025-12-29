import React from "react";
import { Select, SelectItem, Pagination } from "@heroui/react";

interface PaginationBarProps {
    page: number;
    setPage: (page: number) => void;
    total: number;
    rowsPerPage: number;
    handleRowsPerPageChange: (value: number) => void;
}

const PaginationBar: React.FC<PaginationBarProps> = ({page, setPage, total, rowsPerPage, handleRowsPerPageChange}) => {
    return (
       <div className="flex flex-wrap justify-between items-center mt-4 gap-2">
            <div className="flex items-center gap-2 text-gray-700 flex-wrap">
                <span>Показывать на странице</span>
                <Select
                    selectedKeys={[rowsPerPage.toString()]}
                    onSelectionChange={(keys) =>
                        handleRowsPerPageChange(Number(Array.from(keys)[0]))
                    }
                    className="w-16"
                    classNames={{
                        trigger: [
                            "bg-transparent border-none p-0 h-auto",
                            "flex items-center justify-end gap-1 cursor-pointer transition-colors",
                            "hover:text-blue-600",
                        ],
                        value: [
                            "text-blue-600 font-medium text-[15px] leading-none",
                        ],
                        selectorIcon: [
                            "text-gray-500 scale-90 translate-y-[1px] transition-transform",
                            "group-data-[open=true]:rotate-180",
                        ],
                        popoverContent: [
                            "bg-white border border-blue-200 rounded-xl shadow-lg",
                            "p-1 mt-2 transition-all duration-200 ease-out",
                        ],
                        listbox: ["p-1 flex flex-col gap-1"]
                    }}
                    aria-label="Rows per page"
                >
                    <SelectItem key="5">5</SelectItem>
                    <SelectItem key="10">10</SelectItem>
                    <SelectItem key="15">15</SelectItem>
                    <SelectItem key="20">20</SelectItem>
                    <SelectItem key="50">50</SelectItem>
                </Select>
            </div>
            <div className="flex justify-center items-center w-full sm:w-auto overflow-x-auto">
                <div className="flex border border-blue-500 rounded-2xl overflow-hidden">
                    <Pagination
                        total={Math.ceil(total / rowsPerPage)}
                        page={page}
                        onChange={setPage}
                        showControls
                        siblings={1}
                        boundaries={0}
                        classNames={{
                            base: "flex items-center gap-0",
                            wrapper: "flex gap-0",
                            item: [
                                "w-10 h-10 flex items-center justify-center text-sm font-medium transition-all duration-200",
                                "border-l border-blue-500 text-blue-600 hover:bg-blue-50",
                                "data-[active=true]:bg-blue-600 data-[active=true]:text-white",
                                "first:border-l-0",
                            ],
                            prev: [
                                "w-8 h-10 flex items-center justify-center text-blue-600 hover:bg-blue-50",
                                "rounded-l-2xl border-blue-500",
                            ],
                            next: [
                                "w-10 h-10 flex items-center justify-center text-blue-600 hover:bg-blue-50",
                                "rounded-r-2xl border-l border-blue-500",
                            ],
                        }}
                    />
                </div>
            </div>
        </div>
    )
}

export default PaginationBar