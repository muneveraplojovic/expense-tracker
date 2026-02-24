import React from 'react'
import { LuArrowRight } from 'react-icons/lu'
import moment from "moment";
import TransactionInfoCard from '../Cards/TransactionInfoCard';
import { useNavigate } from 'react-router-dom';

const RecentTransactions = ({ transactions, onSeeMore }) => {
    const navigate = useNavigate();

    const handleSeeAll = () => {
        if (!transactions || transactions.length === 0) {
            onSeeMore?.();
            return;
        }
        // Gleda PRVU (najskoriju) transakciju jer je lista sortirana desc
        const firstTransaction = transactions[0];
        if (firstTransaction.type === 'expense') {
            navigate('/expense');
        } else {
            navigate('/income');
        }
    };

    return (
        <div className="card">
            <div className="flex items-center justify-between">
                <h5 className="text-lg">Recent Transactions</h5>

                <button className='card-btn cursor-pointer' onClick={handleSeeAll}>
                    See All <LuArrowRight className="text-base" />
                </button>
            </div>

            <div className="mt-6">
                {transactions && transactions.length > 0 ? (
                    transactions.slice(0, 5).map((item) => (
                        <TransactionInfoCard
                            key={item._id}
                            title={item.type === 'expense' ? item.category : item.source}
                            icon={item.icon}
                            date={moment(item.date).format("Do MMM YYYY")}
                            amount={item.amount}
                            type={item.type}
                            hideDeleteBtn
                        />
                    ))
                ) : (
                    <p className="text-gray-500 text-sm">No recent transactions</p>
                )}
            </div>
        </div>
    )
}

export default RecentTransactions