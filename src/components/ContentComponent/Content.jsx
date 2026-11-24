import React from 'react';
import {connect} from 'react-redux';

import {fetchPastLaunches, fetchUpcomingLaunches} from "../../api/spaceX";

import {getFutureLaunches, getPastLaunches, selectLaunches} from '../../redux/actions/ActionIndex';

import './ContentStyle.css';

const dateFormat = new Intl.DateTimeFormat('en-GB', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric'
});

const formatDate = (isoDate) => isoDate ? dateFormat.format(new Date(isoDate)) : '';

class Content extends React.Component {
    state = {loading: true, error: null};

    async getData() {
        try {
            const [past, upcoming] = await Promise.all([
                fetchPastLaunches(),
                fetchUpcomingLaunches()
            ]);
            this.props.getPastLaunches(past);
            this.props.selectLaunches(past);
            this.props.getFutureLaunches(upcoming);
            this.setState({loading: false, error: null});
        } catch (err) {
            console.error("Failed to fetch SpaceX launches:", err);
            const status = err.response?.status;
            const reason = status === 429
                ? "The Launch Library API rate limit was reached — please try again in a few minutes."
                : `The Launch Library API could not be reached${status ? ` (HTTP ${status})` : ""} — please try again later.`;
            this.setState({loading: false, error: `Could not load launch data. ${reason}`});
        }
    }

    renderStatusRow(message) {
        return (
            <tr>
                <td colSpan={5} style={{textAlign: "center"}}>{message}</td>
            </tr>
        );
    }

    componentDidMount() {
        this.getData();
    }

    handleRowClick = (link) => {
        if (link) {
            window.open(link, "_blank", "noopener");
        }
    };

    renderLaunches() {
        const search = this.props.searchValue.toLowerCase();
        return this.props.selectedLaunches
            .filter(launch => search === ''
                || launch.missionName.toLowerCase().includes(search)
                || formatDate(launch.launchDate).includes(search)
                || launch.launchSite.toLowerCase().includes(search)
                || launch.rocketName.toLowerCase().includes(search))
            .map((launch) => {
                return (
                    <tr className={launch.link ? "clickable" : ""} key={launch.id}
                        onClick={launch.link ? () => this.handleRowClick(launch.link) : undefined}>
                        <td className="badge">
                            {launch.missionPatch ?
                                <img alt="Mission Badge" style={{maxHeight: "100px", width: "auto"}}
                                     src={launch.missionPatch}/> : ""}
                        </td>
                        <td>
                            <h3>{launch.missionName}</h3>
                        </td>
                        <td>
                            {launch.launchSite}
                        </td>
                        <td>
                            {formatDate(launch.launchDate)}
                        </td>
                        <td>
                            {launch.rocketName}
                        </td>
                    </tr>
                );
            })
    }


    render() {

        return (
            <div className="ui column eight wide">
                <table className="ui striped table stackable">
                    <thead>
                    <tr>
                        <th id={"missionBadge"}>Mission Badge</th>
                        <th>Mission Name</th>
                        <th>Launch Site</th>
                        <th>Launch Date</th>
                        <th>Rocket Name</th>
                    </tr>
                    </thead>
                    <tbody>
                    {this.state.error
                        ? this.renderStatusRow(this.state.error)
                        : this.state.loading
                            ? this.renderStatusRow("Loading launches…")
                            : this.renderLaunches()}
                    </tbody>
                </table>
            </div>
        );
    }
}

const mapStateToProps = (state) => {

    //console.log(state);

    return {
        launches: state.launches,
        selectedLaunches: state.selectedLaunches,
        searchValue: state.searchValue
    }
};

export default connect(mapStateToProps, {
    getPastLaunches,
    getFutureLaunches,
    selectLaunches
})(Content);
